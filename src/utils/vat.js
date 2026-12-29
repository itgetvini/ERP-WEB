export const VAT_RATE_2026 = 8;
export const VAT_RATE_2027 = 10;
export const VAT_2027_EFFECTIVE_AT = new Date('2027-01-01T00:00:00+07:00');
export const DEFAULT_VAT_RATE = 10;

export const getDefaultVatRate = () => DEFAULT_VAT_RATE;

export const resolveVatRate = (recordOrVatRate, referenceDate = new Date()) => {
  if (recordOrVatRate && typeof recordOrVatRate === 'object' && !(recordOrVatRate instanceof Date)) {
    const raw = recordOrVatRate.vatRate;
    if (raw !== undefined && raw !== null && raw !== '' && Number.isFinite(Number(raw)) && Number(raw) >= 0) {
      return Number(raw);
    }
    return getDefaultVatRate(recordOrVatRate.createdAt || referenceDate);
  }

  if (
    recordOrVatRate !== undefined &&
    recordOrVatRate !== null &&
    recordOrVatRate !== '' &&
    Number.isFinite(Number(recordOrVatRate)) &&
    Number(recordOrVatRate) >= 0
  ) {
    return Number(recordOrVatRate);
  }

  return getDefaultVatRate(referenceDate);
};
