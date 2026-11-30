'use client';

import React, { createContext, useContext, useEffect, useState } from 'react';

export type Language = 'en' | 'hi';

export interface Translations {
  [key: string]: {
    en: string;
    hi: string;
  };
}

export const translations: Translations = {
  // Navigation
  nav_dashboard: { en: 'Dashboard', hi: 'डैशबोर्ड' },
  nav_overview: { en: 'Overview', hi: 'मुख्य विवरण' },
  nav_govt_intake: { en: 'Govt Intake (Inward)', hi: 'सरकारी इनटेक (आवक)' },
  nav_work_orders: { en: 'Work Orders', hi: 'कार्य आदेश (वर्क ऑर्डर)' },
  nav_work_orders_sub: { en: 'Sanction Intake', hi: 'स्वीकृति व साइज' },
  nav_agency_ops: { en: 'Agency Operations (Outward)', hi: 'एजेंसी ऑपरेशंस (जावक)' },
  nav_media_master: { en: 'Media Master', hi: 'मीडिया मास्टर' },
  nav_media_master_sub: { en: 'DAVP Rate Cards', hi: 'डीएवीपी दर सूची' },
  nav_maker_checker: { en: 'Maker-Checker', hi: 'मेकर-चेकर गेट' },
  nav_maker_checker_sub: { en: 'RO Dispatch Matrix', hi: 'आरओ प्रेषण सत्यापन' },
  nav_staff_tracker: { en: 'Staff Follow-up', hi: 'स्टाफ फॉलो-अप' },
  nav_staff_tracker_sub: { en: 'Calls & Full Vouchers', hi: 'कॉल व भौतिक अखबार वाउचर' },
  nav_finance: { en: 'Finance & Privacy', hi: 'वित्त एवं बिलिंग' },
  nav_invoicing: { en: 'Govt Invoicing', hi: 'सरकारी बिलिंग' },
  nav_invoicing_sub: { en: 'Order Tax Bill & 5% GST', hi: 'टैक्स बिल व 5% जीएसटी' },
  nav_ledger: { en: 'Encrypted Ledger', hi: 'गोपनीय लेजर' },
  nav_ledger_sub: { en: 'AES-256 Net Profit', hi: 'AES-256 शुद्ध लाभ' },
  nav_hr_group: { en: 'HR, Attendance & Team', hi: 'एचआर, हाजिरी एवं टीम' },
  nav_users: { en: 'Team & Roles', hi: 'टीम एवं भूमिकाएं (MD/स्टाफ)' },
  nav_users_sub: { en: 'Staff & MD Access', hi: 'स्टाफ एवं एमडी डायरेक्टरी' },
  nav_attendance: { en: 'Biometric Attendance', hi: 'बायोमेट्रिक हाजिरी' },
  nav_attendance_sub: { en: 'Geofence & Selfie', hi: 'जियोफेंस एवं सेल्फी' },
  nav_leaves: { en: 'Leave Applications', hi: 'छुट्टी आवेदन' },
  nav_leaves_sub: { en: 'Quotas & Approvals', hi: 'स्वीकृति व बैलेंस' },
  nav_payroll: { en: 'Payroll & Salaries', hi: 'सैलरी एवं पेरोल' },
  nav_payroll_sub: { en: 'Monthly Register & Slips', hi: 'मंथली पेस्लिप व आरटीजीएस' },
  nav_settings: { en: 'Settings', hi: 'सेटिंग्स' },
  nav_settings_sub: { en: 'Letterhead & Modules', hi: 'लेटरहेड, ब्रांड व सुरक्षा' },

  // Mobile Bottom Bar
  dock_home: { en: 'Home', hi: 'होम' },
  dock_orders: { en: 'Orders', hi: 'ऑर्डर्स' },
  dock_new_wo: { en: 'New WO', hi: 'नया ऑर्डर' },
  dock_calls: { en: 'Calls', hi: 'कॉल्स' },
  dock_billing: { en: 'Billing', hi: 'बिलिंग' },
  dock_more: { en: 'More', hi: 'अन्य' },

  // Roles
  role_super_admin: { en: 'Super Admin', hi: 'सुपर एडमिन' },
  role_operations: { en: 'Operations', hi: 'ऑपरेशंस' },
  role_staff: { en: 'Staff Executive', hi: 'स्टाफ एग्जीक्यूटिव' },
  role_accountant: { en: 'Accounts Lead', hi: 'एकाउंट्स लीड' },

  // Actions
  action_sign_in: { en: 'Sign In to Portal', hi: 'पोर्टल में प्रवेश करें' },
  action_exit: { en: 'Exit', hi: 'लॉग आउट' },
  action_save_settings: { en: 'Save All Settings', hi: 'सभी सेटिंग्स सुरक्षित करें' },
  action_saving: { en: 'Saving...', hi: 'सुरक्षित हो रहा है...' },
  action_refresh: { en: 'Refresh', hi: 'ताज़ा करें' },

  // Login Page
  login_title: { en: 'AdAgency ERP', hi: 'विज्ञापन एजेंसी ईआरपी' },
  login_subtitle: { en: 'Government Advertising Agency Automation and RO Management Portal', hi: 'सरकारी विज्ञापन एजेंसी ऑटोमेशन एवं आरओ प्रबंधन पोर्टल' },
  login_demo_heading: { en: 'One-Click Demo Logins (Click to Log In)', hi: 'वन-क्लिक डेमो लॉगइन (सीधे प्रवेश हेतु क्लिक करें)' },
  login_email_label: { en: 'Official Email', hi: 'आधिकारिक ईमेल' },
  login_password_label: { en: 'Password', hi: 'पासवर्ड' },
  login_security_badge: { en: 'Protected by Honeypot Bot Trap & 5-Attempt Rate Limiting', hi: 'हिडन बॉट-ट्रैप एवं 5-अटेम्प्ट रेट लिमिटर द्वारा सुरक्षित' },

  // System Badge
  port_active: { en: 'Port 7001 Active', hi: 'पोर्ट 7001 सक्रिय' },
  single_tenant: { en: 'Single-Tenant SaaS', hi: 'सिंगल-टेनेंट सास' },
  live_badge: { en: 'Cloudflare Live Online', hi: 'क्लाउडफ्लेयर पर लाइव' },
};

interface LanguageContextType {
  lang: Language;
  setLanguage: (l: Language) => void;
  toggleLanguage: () => void;
  t: (key: string) => string;
}

const LanguageContext = createContext<LanguageContextType>({
  lang: 'en',
  setLanguage: () => {},
  toggleLanguage: () => {},
  t: (key: string) => key,
});

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [lang, setLang] = useState<Language>('en');

  useEffect(() => {
    const saved = typeof window !== 'undefined' ? (localStorage.getItem('adagency_lang') as Language | null) : null;
    if (saved === 'hi' || saved === 'en') {
      setLang(saved);
    }
  }, []);

  const setLanguage = (newLang: Language) => {
    setLang(newLang);
    if (typeof window !== 'undefined') {
      localStorage.setItem('adagency_lang', newLang);
    }
  };

  const toggleLanguage = () => {
    const next: Language = lang === 'en' ? 'hi' : 'en';
    setLanguage(next);
  };

  const t = (key: string): string => {
    if (translations[key] && translations[key][lang]) {
      return translations[key][lang];
    }
    return key;
  };

  return (
    <LanguageContext.Provider value={{ lang, setLanguage, toggleLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  );
}

export const useLanguage = () => useContext(LanguageContext);
