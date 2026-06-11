import {
  AutonomousCommunity,
  PropertyType,
  TaxProfile,
} from '../types/MortgageCalculationInput.ts';

export type TaxRates = {
  transferTaxRate: number;
  documentTaxRate: number;
  taxType: 'ITP' | 'IVA';
};

type CommunityTaxRates = {
  itpGeneral: number;
  itpReduced: number;
  ajdGeneral: number;
  ajdReduced: number;
};

const COMMUNITY_TAX_RATES: Record<AutonomousCommunity, CommunityTaxRates> = {
  [AutonomousCommunity.ANDALUCIA]: {
    itpGeneral: 0.07,
    itpReduced: 0.035,
    ajdGeneral: 0.012,
    ajdReduced: 0.006,
  },
  [AutonomousCommunity.ARAGON]: {
    itpGeneral: 0.08,
    itpReduced: 0.04,
    ajdGeneral: 0.01,
    ajdReduced: 0.005,
  },
  [AutonomousCommunity.ASTURIAS]: {
    itpGeneral: 0.08,
    itpReduced: 0.03,
    ajdGeneral: 0.012,
    ajdReduced: 0.006,
  },
  [AutonomousCommunity.BALEARES]: {
    itpGeneral: 0.08,
    itpReduced: 0.03,
    ajdGeneral: 0.012,
    ajdReduced: 0.006,
  },
  [AutonomousCommunity.CANARIAS]: {
    itpGeneral: 0.065,
    itpReduced: 0.03,
    ajdGeneral: 0.0075,
    ajdReduced: 0.00375,
  },
  [AutonomousCommunity.CANTABRIA]: {
    itpGeneral: 0.1,
    itpReduced: 0.05,
    ajdGeneral: 0.015,
    ajdReduced: 0.0075,
  },
  [AutonomousCommunity.CASTILLA_LA_MANCHA]: {
    itpGeneral: 0.09,
    itpReduced: 0.045,
    ajdGeneral: 0.015,
    ajdReduced: 0.0075,
  },
  [AutonomousCommunity.CASTILLA_Y_LEON]: {
    itpGeneral: 0.08,
    itpReduced: 0.03,
    ajdGeneral: 0.015,
    ajdReduced: 0.0075,
  },
  [AutonomousCommunity.CATALUNA]: {
    itpGeneral: 0.1,
    itpReduced: 0.05,
    ajdGeneral: 0.015,
    ajdReduced: 0.0075,
  },
  [AutonomousCommunity.CEUTA]: {
    itpGeneral: 0.06,
    itpReduced: 0.03,
    ajdGeneral: 0.005,
    ajdReduced: 0.0025,
  },
  [AutonomousCommunity.COMUNIDAD_VALENCIANA]: {
    itpGeneral: 0.1,
    itpReduced: 0.04,
    ajdGeneral: 0.015,
    ajdReduced: 0.0075,
  },
  [AutonomousCommunity.EXTREMADURA]: {
    itpGeneral: 0.08,
    itpReduced: 0.03,
    ajdGeneral: 0.015,
    ajdReduced: 0.0075,
  },
  [AutonomousCommunity.GALICIA]: {
    itpGeneral: 0.09,
    itpReduced: 0.03,
    ajdGeneral: 0.015,
    ajdReduced: 0.0075,
  },
  [AutonomousCommunity.LA_RIOJA]: {
    itpGeneral: 0.07,
    itpReduced: 0.03,
    ajdGeneral: 0.01,
    ajdReduced: 0.005,
  },
  [AutonomousCommunity.MADRID]: {
    itpGeneral: 0.06,
    itpReduced: 0.04,
    ajdGeneral: 0.0075,
    ajdReduced: 0.00375,
  },
  [AutonomousCommunity.MELILLA]: {
    itpGeneral: 0.06,
    itpReduced: 0.03,
    ajdGeneral: 0.005,
    ajdReduced: 0.0025,
  },
  [AutonomousCommunity.MURCIA]: {
    itpGeneral: 0.08,
    itpReduced: 0.03,
    ajdGeneral: 0.015,
    ajdReduced: 0.0075,
  },
  [AutonomousCommunity.NAVARRA]: {
    itpGeneral: 0.06,
    itpReduced: 0.03,
    ajdGeneral: 0.005,
    ajdReduced: 0.0025,
  },
  [AutonomousCommunity.PAIS_VASCO]: {
    itpGeneral: 0.07,
    itpReduced: 0.03,
    ajdGeneral: 0.005,
    ajdReduced: 0.0025,
  },
};

const IVA_GENERAL_RATE = 0.1;
const IVA_REDUCED_VPO_RATE = 0.04;

export function getTaxRates(
  autonomousCommunity: AutonomousCommunity,
  propertyType: PropertyType,
  taxProfile: TaxProfile,
): TaxRates {
  const communityTaxRates = COMMUNITY_TAX_RATES[autonomousCommunity];
  const isReducedProfile = taxProfile === TaxProfile.REDUCED;

  if (propertyType === PropertyType.SECOND_HAND) {
    return {
      transferTaxRate: isReducedProfile
        ? communityTaxRates.itpReduced
        : communityTaxRates.itpGeneral,
      documentTaxRate: 0,
      taxType: 'ITP',
    };
  }

  return {
    transferTaxRate: isReducedProfile ? IVA_REDUCED_VPO_RATE : IVA_GENERAL_RATE,
    documentTaxRate: isReducedProfile
      ? communityTaxRates.ajdReduced
      : communityTaxRates.ajdGeneral,
    taxType: 'IVA',
  };
}
