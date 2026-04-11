const BASE_THEME = {
  h1: 'font-size: 26px; line-height: 1.4; font-weight: 700; color: #1f2a37; margin: 0 0 20px;',
  h3: 'font-size: 18px; line-height: 1.5; font-weight: 700; color: #1f2a37; margin: 22px 0 10px;',
  paragraph: 'font-size: 16px; line-height: 1.85; color: #2b2b2b; margin: 0 0 16px;',
  ul: 'margin: 0 0 16px 0; padding-left: 1.4em;',
  ol: 'margin: 0 0 16px 0; padding-left: 1.4em;',
  li: 'font-size: 16px; line-height: 1.85; color: #2b2b2b; margin: 0 0 8px;',
  divider: 'border: 0; border-top: 1px solid #d9e2f2; margin: 24px 0;',
};

const THEMES = {
  'patient-education': {
    ...BASE_THEME,
    h2: 'font-size: 21px; line-height: 1.5; font-weight: 700; color: #1f2a37; margin: 28px 0 14px; padding-left: 10px; border-left: 4px solid #1d6fdc;',
    blockquote: 'margin: 0 0 16px; padding: 12px 14px; background: #f5f8ff; border-left: 4px solid #7aa8f5; color: #29405c; font-size: 15px; line-height: 1.8;',
    tipBox: 'margin: 0 0 18px; padding: 14px 16px; background: #f3f8ff; border-radius: 10px; border-left: 4px solid #7aa8f5;',
    tipBoxText: 'margin: 0; font-size: 15px; line-height: 1.8; color: #29405c;',
    warningBox: 'margin: 0 0 18px; padding: 14px 16px; background: #fff7f0; border-radius: 10px; border-left: 4px solid #ea8a3a;',
    warningBoxText: 'margin: 0; font-size: 15px; line-height: 1.8; color: #6a3b12;',
    ctaBox: 'margin: 24px 0 0; padding: 16px 18px; background: #f5f7fa; border-radius: 12px; border: 1px solid #d9e2ec;',
    ctaBoxText: 'margin: 0; font-size: 15px; line-height: 1.8; color: #334155;',
  },
  'doctor-brand': {
    ...BASE_THEME,
    h2: 'font-size: 21px; line-height: 1.5; font-weight: 700; color: #16323f; margin: 28px 0 14px; padding-left: 10px; border-left: 4px solid #0f766e;',
    blockquote: 'margin: 0 0 16px; padding: 12px 14px; background: #f2fbf9; border-left: 4px solid #0f766e; color: #18453f; font-size: 15px; line-height: 1.8;',
    tipBox: 'margin: 0 0 18px; padding: 14px 16px; background: #f2fbf9; border-radius: 10px; border-left: 4px solid #2ea597;',
    tipBoxText: 'margin: 0; font-size: 15px; line-height: 1.8; color: #18453f;',
    warningBox: 'margin: 0 0 18px; padding: 14px 16px; background: #fff7f0; border-radius: 10px; border-left: 4px solid #b45309;',
    warningBoxText: 'margin: 0; font-size: 15px; line-height: 1.8; color: #713f12;',
    ctaBox: 'margin: 24px 0 0; padding: 16px 18px; background: #f8fafc; border-radius: 12px; border: 1px solid #cbd5e1;',
    ctaBoxText: 'margin: 0; font-size: 15px; line-height: 1.8; color: #334155;',
    opinionLeadBox: 'margin: 0 0 18px; padding: 16px 18px; background: #f2fbf9; border-radius: 12px; border-left: 4px solid #0f766e;',
    opinionLeadBoxText: 'margin: 0; font-size: 16px; line-height: 1.85; color: #16323f; font-weight: 600;',
    clinicalObservationBox: 'margin: 0 0 18px; padding: 14px 16px; background: #f7fbfa; border-radius: 10px; border-left: 4px solid #2ea597;',
    clinicalObservationBoxText: 'margin: 0; font-size: 15px; line-height: 1.8; color: #18453f;',
    professionalJudgmentBox: 'margin: 0 0 18px; padding: 16px 18px; background: #eef6f5; border-radius: 12px; border: 1px solid #c8dfdb;',
    professionalJudgmentBoxText: 'margin: 0; font-size: 15px; line-height: 1.8; color: #16323f; font-weight: 600;',
    expertReminderBox: 'margin: 24px 0 0; padding: 16px 18px; background: #f8fafc; border-radius: 12px; border-left: 4px solid #475569;',
    expertReminderBoxText: 'margin: 0; font-size: 15px; line-height: 1.8; color: #334155;',
  },
};

function getWechatTheme(contentLine = 'patient-education') {
  return THEMES[contentLine] || THEMES['patient-education'];
}

module.exports = {
  getWechatTheme,
};
