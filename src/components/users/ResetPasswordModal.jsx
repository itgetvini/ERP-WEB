import { useEffect, useState } from 'react';
import { X, KeyRound, Eye, EyeOff, RefreshCw, Copy, Check, Loader2, CheckCircle2, Circle } from 'lucide-react';
import { toast } from 'react-toastify';
import { useResetUserPasswordMutation } from '../../api/users';
import { generateIdempotencyKey } from '../../utils/idempotency';
import { USER_ROLE } from '../../utils/enums';

const UPPER = 'ABCDEFGHJKLMNPQRSTUVWXYZ';
const LOWER = 'abcdefghijkmnopqrstuvwxyz';
const DIGITS = '23456789';
const ALL_CHARS = `${UPPER}${LOWER}${DIGITS}!@#$%`;

const generateStrongPassword = (length = 12) => {
    const pick = (pool) => pool[Math.floor(Math.random() * pool.length)];
    const chars = [pick(UPPER), pick(LOWER), pick(DIGITS)];
    while (chars.length < length) {
        chars.push(pick(ALL_CHARS));
    }
    for (let i = chars.length - 1; i > 0; i -= 1) {
        const j = Math.floor(Math.random() * (i + 1));
        [chars[i], chars[j]] = [chars[j], chars[i]];
    }
    return chars.join('');
};

export const ResetPasswordModal = ({ isOpen, user, onClose }) => {
    const [resetUserPassword, { isLoading }] = useResetUserPasswordMutation();
    const [newPassword, setNewPassword] = useState('');
    const [showPassword, setShowPassword] = useState(true);
    const [copied, setCopied] = useState(false);
    const [errorMessage, setErrorMessage] = useState('');
    const [idempotencyKey, setIdempotencyKey] = useState('');

    useEffect(() => {
        if (isOpen) {
            setNewPassword('');
            setShowPassword(true);
            setCopied(false);
            setErrorMessage('');
            setIdempotencyKey(generateIdempotencyKey());
        }
    }, [isOpen, user?.id]);

    if (!isOpen || !user) return null;

    const account = user.account || user.accounts?.[0];
    const accountId = account?.id;

    const checks = {
        minLength: newPassword.length >= 8 && newPassword.length <= 128,
        hasUpper: /[A-Z]/.test(newPassword),
        hasLower: /[a-z]/.test(newPassword),
        hasDigit: /[0-9]/.test(newPassword),
    };
    const isPasswordValid = checks.minLength && checks.hasUpper && checks.hasLower && checks.hasDigit;

    const handleGenerate = () => {
        if (isLoading) return;
        const generated = generateStrongPassword(12);
        setNewPassword(generated);
        setShowPassword(true);
        setCopied(false);
        setErrorMessage('');
    };

    const handleCopy = async () => {
        if (!newPassword) return;
        try {
            await navigator.clipboard.writeText(newPassword);
            setCopied(true);
            toast.success('Đã sao chép mật khẩu mới');
            setTimeout(() => setCopied(false), 2000);
        } catch {
            toast.error('Không thể sao chép vào clipboard');
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (isLoading || !isPasswordValid || !accountId) return;

        setErrorMessage('');
        try {
            await resetUserPassword({
                accountId,
                newPassword,
                idempotencyKey,
            }).unwrap();
            toast.success(`Đã đặt lại mật khẩu cho ${user.fullName || account?.username}`);
            onClose();
        } catch (err) {
            const msg = err?.data?.message || err?.message || 'Không thể đặt lại mật khẩu. Vui lòng thử lại.';
            setErrorMessage(msg);
            toast.error(msg);
        }
    };

    return (
        <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-xs p-4"
            onClick={() => !isLoading && onClose()}
        >
            <div
                className="bg-white rounded-3xl w-full max-w-md shadow-2xl border border-gray-100 overflow-hidden"
                onClick={(e) => e.stopPropagation()}
            >
                <div className="px-6 py-5 border-b border-gray-100 flex items-center justify-between bg-orange-50/50">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-2xl bg-[#F38820] text-white flex items-center justify-center shadow-sm">
                            <KeyRound className="w-5 h-5" />
                        </div>
                        <div>
                            <h3 className="text-base font-black text-gray-900">Đặt lại mật khẩu</h3>
                            <p className="text-xs text-gray-500">Chỉ ADMIN mới có quyền thực hiện</p>
                        </div>
                    </div>
                    <button
                        type="button"
                        onClick={() => !isLoading && onClose()}
                        disabled={isLoading}
                        className="p-2 text-gray-400 hover:text-gray-600 hover:bg-white rounded-xl transition-colors cursor-pointer disabled:opacity-50"
                    >
                        <X className="w-5 h-5" />
                    </button>
                </div>

                <form onSubmit={handleSubmit} className="p-6 space-y-5">
                    <div className="bg-gray-50 rounded-2xl p-4 border border-gray-100 space-y-1">
                        <p className="text-xs font-bold text-gray-400 uppercase tracking-wider">Nhân sự mục tiêu</p>
                        <p className="text-sm font-black text-gray-900">{user.fullName || 'Chưa cập nhật tên'}</p>
                        <p className="text-xs text-gray-600 font-mono">
                            @{account?.username || '—'} · {USER_ROLE[account?.role] || account?.role || '—'}
                        </p>
                    </div>

                    <div className="space-y-2">
                        <div className="flex items-center justify-between">
                            <label className="text-xs font-bold text-gray-700">Mật khẩu mới</label>
                            <button
                                type="button"
                                onClick={handleGenerate}
                                disabled={isLoading}
                                className="inline-flex items-center gap-1.5 text-xs font-bold text-[#F38820] hover:text-[#d97616] cursor-pointer disabled:opacity-50"
                            >
                                <RefreshCw className="w-3.5 h-3.5" />
                                <span>Tạo ngẫu nhiên</span>
                            </button>
                        </div>

                        <div className="relative flex items-center">
                            <input
                                type={showPassword ? 'text' : 'password'}
                                value={newPassword}
                                onChange={(e) => {
                                    setNewPassword(e.target.value);
                                    if (errorMessage) setErrorMessage('');
                                }}
                                readOnly={isLoading}
                                disabled={isLoading}
                                placeholder="Nhập mật khẩu mới..."
                                autoComplete="new-password"
                                className="w-full pl-3.5 pr-20 py-2.5 bg-white border border-gray-200 rounded-xl text-sm font-mono text-gray-900 focus:ring-2 focus:ring-[#F38820]/30 focus:border-[#F38820] outline-none disabled:bg-gray-50"
                            />
                            <div className="absolute right-2 flex items-center gap-1">
                                <button
                                    type="button"
                                    onClick={() => setShowPassword((prev) => !prev)}
                                    disabled={isLoading}
                                    title={showPassword ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'}
                                    className="p-1.5 text-gray-400 hover:text-gray-700 rounded-lg cursor-pointer"
                                >
                                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                                </button>
                                <button
                                    type="button"
                                    onClick={handleCopy}
                                    disabled={!newPassword || isLoading}
                                    title="Sao chép mật khẩu"
                                    className="p-1.5 text-gray-400 hover:text-[#F38820] rounded-lg cursor-pointer disabled:opacity-40"
                                >
                                    {copied ? <Check className="w-4 h-4 text-emerald-600" /> : <Copy className="w-4 h-4" />}
                                </button>
                            </div>
                        </div>

                        <div className="grid grid-cols-2 gap-1.5 pt-1 text-[11px]">
                            {[
                                { ok: checks.minLength, label: '8–128 ký tự' },
                                { ok: checks.hasUpper, label: 'Ít nhất 1 chữ hoa' },
                                { ok: checks.hasLower, label: 'Ít nhất 1 chữ thường' },
                                { ok: checks.hasDigit, label: 'Ít nhất 1 chữ số' },
                            ].map((rule) => (
                                <div
                                    key={rule.label}
                                    className={`flex items-center gap-1.5 ${rule.ok ? 'text-emerald-600 font-semibold' : 'text-gray-400'}`}
                                >
                                    {rule.ok ? <CheckCircle2 className="w-3.5 h-3.5 shrink-0" /> : <Circle className="w-3.5 h-3.5 shrink-0" />}
                                    <span>{rule.label}</span>
                                </div>
                            ))}
                        </div>
                    </div>

                    {errorMessage && (
                        <div className="rounded-xl bg-rose-50 border border-rose-200 px-3.5 py-2.5 text-xs font-semibold text-rose-700">
                            {errorMessage}
                        </div>
                    )}

                    <div className="flex items-center justify-end gap-2.5 pt-2">
                        <button
                            type="button"
                            onClick={onClose}
                            disabled={isLoading}
                            className="px-4 py-2.5 rounded-xl text-sm font-bold text-gray-600 bg-gray-100 hover:bg-gray-200 transition-colors cursor-pointer disabled:opacity-50"
                        >
                            Hủy
                        </button>
                        <button
                            type="submit"
                            disabled={isLoading || !isPasswordValid || !accountId}
                            className="px-5 py-2.5 rounded-xl text-sm font-bold text-white bg-[#F38820] hover:bg-[#d97616] transition-colors flex items-center gap-2 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                            {isLoading && <Loader2 className="w-4 h-4 animate-spin" />}
                            <span>{isLoading ? 'Đang đặt lại...' : 'Xác nhận đặt lại'}</span>
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};
