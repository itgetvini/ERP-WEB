import { formatNumber } from './format';

/**
 * Định dạng số Vinicoin chuẩn dấu chấm phân cách hàng nghìn (VD: 1.500).
 * @param {number|string|null|undefined} value
 * @returns {string}
 */
export const formatVinicoin = (value) => {
  const num = Number(value);
  if (!Number.isFinite(num) || num <= 0) return '0';
  return formatNumber(Math.round(num * 1000) / 1000) || '0';
};

/**
 * Tính số Vinicoin của một công việc (SSOT theo Backend):
 * - VENDOR hoặc CANCELLED => 0
 * - Có rewardVinicoin (đã nghiệm thu hoặc phân bổ subtask) => rewardVinicoin
 * - Ngược lại => job.vinicoin
 * @param {object} task
 * @returns {number}
 */
export const getTaskVinicoin = (task) => {
  if (!task) return 0;
  if (task.performerType === 'VENDOR' || task.status === 'CANCELLED') return 0;

  if (task.rewardVinicoin !== null && task.rewardVinicoin !== undefined && task.rewardVinicoin !== '') {
    const reward = Number(task.rewardVinicoin);
    return Number.isFinite(reward) && reward > 0 ? reward : 0;
  }

  const jobVinicoin = Number(task.job?.vinicoin ?? 0);
  return Number.isFinite(jobVinicoin) && jobVinicoin > 0 ? jobVinicoin : 0;
};

/**
 * Tổng hợp Vinicoin cho tab "Công việc của tôi":
 * - Chỉ tính các task nội bộ chưa hủy mà user là người thực hiện chính (assigneeId).
 * - Tránh cộng trùng khi user chỉ là người hỗ trợ (helperId).
 * @param {Array} tasks
 * @param {string|number} currentUserId
 */
export const summarizeMyTasksVinicoin = (tasks = [], currentUserId) => {
  let earned = 0;
  let totalPotential = 0;
  let acceptedCount = 0;
  let eligibleCount = 0;

  const uid = currentUserId != null ? String(currentUserId) : '';

  tasks.forEach((task) => {
    if (!task || task.status === 'CANCELLED' || task.performerType === 'VENDOR') return;

    const assigneeId = task.assigneeId ?? task.assignee?.id;
    const isMainAssignee = uid ? String(assigneeId ?? '') === uid : true;
    if (!isMainAssignee) return;

    const vc = getTaskVinicoin(task);
    eligibleCount += 1;
    totalPotential += vc;

    if (task.status === 'ACCEPTED') {
      acceptedCount += 1;
      earned += vc;
    }
  });

  const remaining = Math.max(0, totalPotential - earned);
  const progressPercent = totalPotential > 0 ? Math.min(100, Math.round((earned / totalPotential) * 100)) : 0;

  return {
    earned,
    totalPotential,
    remaining,
    acceptedCount,
    eligibleCount,
    progressPercent,
  };
};
