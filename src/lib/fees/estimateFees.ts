export type EstimatedFees = {
  notaryFee: number;
  registryFee: number;
  gestoriaFee: number;
  appraisalFee: number;
};

export function estimateFees(propertyPrice: number): EstimatedFees {
  const notaryFee = roundCurrency(Math.max(675, propertyPrice * 0.00175));
  const registryFee = roundCurrency(Math.max(450, propertyPrice * 0.001));
  const gestoriaFee = 450;
  const appraisalFee = roundCurrency(Math.max(350, propertyPrice * 0.0004));

  return {
    notaryFee,
    registryFee,
    gestoriaFee,
    appraisalFee,
  };
}

function roundCurrency(amount: number): number {
  return Math.round(amount * 100) / 100;
}
