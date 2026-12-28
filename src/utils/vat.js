export const VAT_RATE_2026 = 8;
export const VAT_RATE_2027 = 10;
export const VAT_2027_EFFECTIVE_AT = new Date('2027-01-01T00:00:00+07:00');

export const getDefaultVatRate = (referenceDate = new Date()) => {
  const parsed = referenceDate instanceof Date ? referenceDate : new Date(referenceDate);
  if (Number.isNaN(parsed.getTime())) return VAT_RATE_2026;
  return parsed.getTime() >= VAT_2027_EFFECTIVE_AT.getTime() ? VAT_RATE_2027 : VAT_RATE_2026;
};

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
