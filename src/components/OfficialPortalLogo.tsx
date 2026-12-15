/**
 * Official-style brand emblems for Rajasthan & India Government Education/Finance portals.
 * Self-contained crisp inline SVGs (zero external broken favicon failures, retina sharp).
 */
export function OfficialPortalLogo({
  portalId,
  className = 'h-7 w-7',
}: {
  portalId: string;
  className?: string;
}) {
  switch (portalId) {
    // 1. ShalaDarpan (rajshaladarpan.rajasthan.gov.in) — Official tricolor rising-sun & open book emblem
    case 'shaladarpan':
      return (
        <svg viewBox="0 0 40 40" fill="none" className={className} aria-hidden="true">
          <circle cx="20" cy="20" r="18" fill="#EFF6FF" stroke="#1D4ED8" strokeWidth="1.6" />
          {/* Rising Saffron Sun */}
          <path d="M12.5 18a7.5 7.5 0 0115 0H12.5z" fill="#F97316" />
          <path d="M20 7.5v2.2M13.5 10l1.5 1.5M26.5 10l-1.5 1.5" stroke="#EA580C" strokeWidth="1.6" strokeLinecap="round" />
          {/* Open Book */}
          <path d="M8.5 19.5c4 0 8.5 1.2 11.5 3.5 3-2.3 7.5-3.5 11.5-3.5v8.5c-4 0-8.5 1-11.5 3-3-2-7.5-3-11.5-3v-8.5z" fill="#15803D" />
          <path d="M10.5 21.2c3.2.2 6.8 1.2 9.5 3v4.5c-2.7-1.6-6.3-2.5-9.5-2.6v-4.9z" fill="#FFFFFF" />
          <path d="M29.5 21.2c-3.2.2-6.8 1.2-9.5 3v4.5c2.7-1.6 6.3-2.5 9.5-2.6v-4.9z" fill="#E0F2FE" />
          {/* SD Banner */}
          <rect x="13" y="29" width="14" height="5.5" rx="2.75" fill="#1E3A8A" />
          <text x="20" y="33.1" textAnchor="middle" fill="#FFFFFF" fontSize="4.6" fontWeight="800" fontFamily="sans-serif">SD</text>
        </svg>
      );

    // 2. Staff Window (ShalaDarpan Staff Corner) — Teal-navy staff emblem with SW crest
    case 'staff-window':
      return (
        <svg viewBox="0 0 40 40" fill="none" className={className} aria-hidden="true">
          <rect x="3" y="3" width="34" height="34" rx="10" fill="#0F766E" />
          <rect x="5.5" y="5.5" width="29" height="29" rx="7.5" fill="#FFFFFF" />
          <circle cx="20" cy="14" r="4.6" fill="#0F766E" />
          <path d="M11.5 25.5c0-4.2 3.8-7 8.5-7s8.5 2.8 8.5 7v1.2h-17v-1.2z" fill="#14B8A6" />
          <rect x="10.5" y="27.2" width="19" height="6" rx="3" fill="#0F172A" />
          <text x="20" y="31.5" textAnchor="middle" fill="#FDE047" fontSize="4.6" fontWeight="800" fontFamily="sans-serif">STAFF</text>
        </svg>
      );

    // 2b. Beneficiary Scheme Portal (ShalaDarpan Beneficiary Login) — Student & DBT Scholarship Shield
    case 'beneficiary-login':
      return (
        <svg viewBox="0 0 40 40" fill="none" className={className} aria-hidden="true">
          <circle cx="20" cy="20" r="17.5" fill="#7C3AED" />
          <circle cx="20" cy="20" r="14.6" fill="#F5F3FF" stroke="#DDD6FE" strokeWidth="1.2" />
          <path d="M20 8.5L9.5 13.5 20 18.5l10.5-5L20 8.5z" fill="#6D28D9" />
          <path d="M13 15.8v5.2c0 2 3.1 3.6 7 3.6s7-1.6 7-3.6v-5.2L20 19.2l-7-3.4z" fill="#F59E0B" />
          <rect x="9.5" y="26.2" width="21" height="6.2" rx="3.1" fill="#4C1D95" />
          <text x="20" y="30.7" textAnchor="middle" fill="#FEF08A" fontSize="4.4" fontWeight="800" fontFamily="sans-serif">BENEF</text>
        </svg>
      );

    // 3. IFMS 3.0 (ifms.rajasthan.gov.in) — Official Finance Dept Navy & Gold 3.0 Seal
    case 'ifms3':
      return (
        <svg viewBox="0 0 40 40" fill="none" className={className} aria-hidden="true">
          <rect x="2.5" y="2.5" width="35" height="35" rx="9" fill="#1E3A8A" />
          <path d="M2.5 11.5a9 9 0 019-9h17a9 9 0 019 9v2H2.5v-2z" fill="#F97316" />
          <rect x="2.5" y="13.5" width="35" height="2.2" fill="#FFFFFF" />
          <rect x="2.5" y="15.7" width="35" height="2.2" fill="#16A34A" />
          <text x="20" y="26.5" textAnchor="middle" fill="#FFFFFF" fontSize="8.8" fontWeight="900" fontFamily="sans-serif" letterSpacing="0.3">IFMS</text>
          <rect x="11.5" y="29" width="17" height="6" rx="3" fill="#FACC15" />
          <text x="20" y="33.5" textAnchor="middle" fill="#0F172A" fontSize="5.4" fontWeight="900" fontFamily="sans-serif">3.0</text>
        </svg>
      );

    // 4. PayManager (paymanager.rajasthan.gov.in) — Official Treasury Rupee & PM Emblem
    case 'paymanager':
      return (
        <svg viewBox="0 0 40 40" fill="none" className={className} aria-hidden="true">
          <circle cx="20" cy="20" r="17.5" fill="#15803D" />
          <circle cx="20" cy="20" r="14.5" fill="#FEFCE8" stroke="#F59E0B" strokeWidth="1.6" />
          <circle cx="20" cy="15.5" r="7.5" fill="#F59E0B" />
          <text x="20" y="19.3" textAnchor="middle" fill="#FFFFFF" fontSize="10.5" fontWeight="900" fontFamily="sans-serif">₹</text>
          <rect x="9.5" y="24.8" width="21" height="6.8" rx="3.4" fill="#14532D" />
          <text x="20" y="29.8" textAnchor="middle" fill="#FEF08A" fontSize="5.2" fontWeight="800" fontFamily="sans-serif">PAYMGR</text>
        </svg>
      );

    // 5. Rajasthan SSO / SIPF (sso.rajasthan.gov.in) — Signature 4-Color RajSSO Ring & Key Emblem
    case 'sso-sipf':
      return (
        <svg viewBox="0 0 40 40" fill="none" className={className} aria-hidden="true">
          <circle cx="20" cy="20" r="17.5" fill="#FFFFFF" stroke="#E2E8F0" strokeWidth="1.2" />
          {/* 4-quadrant RajSSO iconic color ring */}
          <path d="M20 4.5A15.5 15.5 0 0135.5 20h-4A11.5 11.5 0 0020 8.5v-4z" fill="#F97316" />
          <path d="M35.5 20A15.5 15.5 0 0120 35.5v-4A11.5 11.5 0 0031.5 20h4z" fill="#16A34A" />
          <path d="M20 35.5A15.5 15.5 0 014.5 20h4A11.5 11.5 0 0020 31.5v4z" fill="#2563EB" />
          <path d="M4.5 20A15.5 15.5 0 0120 4.5v4A11.5 11.5 0 008.5 20h-4z" fill="#E11D48" />
          <circle cx="20" cy="20" r="10.2" fill="#0F172A" />
          <text x="20" y="23.2" textAnchor="middle" fill="#FFFFFF" fontSize="8.6" fontWeight="900" fontFamily="sans-serif" letterSpacing="0.4">SSO</text>
        </svg>
      );

    // 6. UDISE+ (udiseplus.gov.in) — Official Ministry of Education UDISE+ Logo
    case 'udise-plus':
      return (
        <svg viewBox="0 0 40 40" fill="none" className={className} aria-hidden="true">
          <rect x="2.5" y="2.5" width="35" height="35" rx="9" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="1.2" />
          <rect x="5" y="5" width="30" height="19" rx="5.5" fill="#1D4ED8" />
          <text x="16.5" y="18.8" textAnchor="middle" fill="#FFFFFF" fontSize="11.5" fontWeight="900" fontFamily="sans-serif">U</text>
          <path d="M26 10.5v8M22 14.5h8" stroke="#FACC15" strokeWidth="3" strokeLinecap="round" />
          <text x="20" y="32.2" textAnchor="middle" fill="#EA580C" fontSize="6.4" fontWeight="900" fontFamily="sans-serif" letterSpacing="0.4">UDISE+</text>
        </svg>
      );

    // 7. RGHS Portal (rghs.rajasthan.gov.in) — Official Rajasthan Health Scheme Cross & Shield
    case 'rghs':
      return (
        <svg viewBox="0 0 40 40" fill="none" className={className} aria-hidden="true">
          <path d="M20 3.5L6.5 9v10c0 8.5 5.8 14.8 13.5 17.5 7.7-2.7 13.5-9 13.5-17.5V9L20 3.5z" fill="#DC2626" />
          <path d="M20 6.5L9.5 10.8v8.2c0 6.8 4.4 11.9 10.5 14.3 6.1-2.4 10.5-7.5 10.5-14.3v-8.2L20 6.5z" fill="#FFFFFF" />
          <rect x="17.3" y="10.8" width="5.4" height="13.4" rx="1.2" fill="#DC2626" />
          <rect x="13.3" y="14.8" width="13.4" height="5.4" rx="1.2" fill="#DC2626" />
          <rect x="10.5" y="25.5" width="19" height="5.6" rx="2.8" fill="#0F766E" />
          <text x="20" y="29.8" textAnchor="middle" fill="#FFFFFF" fontSize="4.8" fontWeight="800" fontFamily="sans-serif">RGHS</text>
        </svg>
      );

    // 8. RBSE Board Ajmer (rajeduboard.rajasthan.gov.in) — Traditional Maroon & Gold Circular Crest
    case 'rbse':
      return (
        <svg viewBox="0 0 40 40" fill="none" className={className} aria-hidden="true">
          <circle cx="20" cy="20" r="17.5" fill="#881337" />
          <circle cx="20" cy="20" r="14.6" fill="#FFFBEB" stroke="#F59E0B" strokeWidth="1.6" />
          {/* Lamp of Knowledge */}
          <path d="M20 8.5c1.6 2 2.4 3.5 1.4 5.2-.6 1-2.2 1-2.8 0-1-1.7-.2-3.2 1.4-5.2z" fill="#F97316" />
          <path d="M12.5 15.5h15c-1.5 3.6-4.2 5.2-7.5 5.2s-6-1.6-7.5-5.2z" fill="#B45309" />
          <rect x="15.5" y="20.7" width="9" height="1.8" rx="0.9" fill="#92400E" />
          <rect x="10" y="24.2" width="20" height="6.6" rx="3.3" fill="#881337" />
          <text x="20" y="29.1" textAnchor="middle" fill="#FDE68A" fontSize="5.4" fontWeight="900" fontFamily="sans-serif" letterSpacing="0.4">RBSE</text>
        </svg>
      );

    // 9. RajKaj (rajkaj.rajasthan.gov.in) — Royal Peacock-Blue & Saffron Rajasthan e-Office Crest
    case 'rajkaj':
      return (
        <svg viewBox="0 0 40 40" fill="none" className={className} aria-hidden="true">
          <rect x="2.5" y="2.5" width="35" height="35" rx="9.5" fill="#1E40AF" />
          <path d="M8.5 13a3 3 0 013-3h6l2.5 2.8h8.5a3 3 0 013 3v11.5a3 3 0 01-3 3h-17a3 3 0 01-3-3V13z" fill="#FFFFFF" />
          <path d="M8.5 15.5h23v3.5h-23v-3.5z" fill="#F59E0B" />
          <text x="20" y="27.2" textAnchor="middle" fill="#1E3A8A" fontSize="7.4" fontWeight="900" fontFamily="sans-serif">RajKaj</text>
        </svg>
      );

    // 10. Education Dept Rajasthan (education.rajasthan.gov.in) — Official Tricolor & Ashoka Emblem
    case 'education-dept':
      return (
        <svg viewBox="0 0 40 40" fill="none" className={className} aria-hidden="true">
          <circle cx="20" cy="20" r="17.5" fill="#FFFFFF" stroke="#0F766E" strokeWidth="1.6" />
          <path d="M5 14A16.5 16.5 0 0135 14H5z" fill="#F97316" />
          <path d="M5 26A16.5 16.5 0 0035 26H5z" fill="#16A34A" />
          <circle cx="20" cy="20" r="5" stroke="#1E3A8A" strokeWidth="1.5" fill="#FFFFFF" />
          <circle cx="20" cy="20" r="1.4" fill="#1E3A8A" />
          <path d="M20 15v10M15 20h10M16.5 16.5l7 7M23.5 16.5l-7 7" stroke="#1E3A8A" strokeWidth="0.9" />
          <text x="20" y="33.5" textAnchor="middle" fill="#FFFFFF" fontSize="4.6" fontWeight="800" fontFamily="sans-serif">RAJ EDU</text>
        </svg>
      );

    // 11. PM POSHAN / MDM (pmposhan.education.gov.in) — Warm Nutrition Bowl & Saffron Sun Emblem
    case 'pm-poshan':
      return (
        <svg viewBox="0 0 40 40" fill="none" className={className} aria-hidden="true">
          <circle cx="20" cy="20" r="17.5" fill="#FFF7ED" stroke="#EA580C" strokeWidth="1.6" />
          <circle cx="20" cy="14.5" r="5.5" fill="#F59E0B" />
          <path d="M9.5 19h21c-.8 5.5-5 9.2-10.5 9.2S10.3 24.5 9.5 19z" fill="#15803D" />
          <path d="M13 19c1.8-2.4 4.2-3.4 7-3.4s5.2 1 7 3.4H13z" fill="#FDE047" />
          <rect x="10.5" y="29.5" width="19" height="5.5" rx="2.75" fill="#EA580C" />
          <text x="20" y="33.5" textAnchor="middle" fill="#FFFFFF" fontSize="4.8" fontWeight="800" fontFamily="sans-serif">POSHAN</text>
        </svg>
      );

    // 12. Shala Siddhi (shaalasiddhi.niepa.ac.in) — NIEPA Star & Evaluation Crest
    case 'shala-siddhi':
      return (
        <svg viewBox="0 0 40 40" fill="none" className={className} aria-hidden="true">
          <rect x="2.5" y="2.5" width="35" height="35" rx="9.5" fill="#0369A1" />
          <rect x="5" y="5" width="30" height="30" rx="7" fill="#FFFFFF" />
          <rect x="9.5" y="20" width="4.5" height="8" rx="1.2" fill="#0284C7" />
          <rect x="16" y="15.5" width="4.5" height="12.5" rx="1.2" fill="#10B981" />
          <rect x="22.5" y="11" width="4.5" height="17" rx="1.2" fill="#F59E0B" />
          <path d="M29 7.5l1 2.2 2.4.3-1.8 1.6.5 2.4L29 12.8l-2.1 1.2.5-2.4-1.8-1.6 2.4-.3 1-2.2z" fill="#EF4444" />
          <text x="20" y="33.2" textAnchor="middle" fill="#0369A1" fontSize="4.6" fontWeight="900" fontFamily="sans-serif">NIEPA</text>
        </svg>
      );

    // 13. Citizen Window / School Search (ShalaDarpan Citizen Corner)
    case 'citizen-window':
      return (
        <svg viewBox="0 0 40 40" fill="none" className={className} aria-hidden="true">
          <circle cx="20" cy="20" r="17.5" fill="#0284C7" />
          <circle cx="20" cy="20" r="14.5" fill="#F0F9FF" />
          <circle cx="18" cy="17" r="6" stroke="#0369A1" strokeWidth="2.4" fill="#FFFFFF" />
          <path d="M22.5 21.5l5 5" stroke="#0369A1" strokeWidth="2.8" strokeLinecap="round" />
          <rect x="9" y="27" width="22" height="5.5" rx="2.75" fill="#0369A1" />
          <text x="20" y="31.1" textAnchor="middle" fill="#FFFFFF" fontSize="4.3" fontWeight="800" fontFamily="sans-serif">CITIZEN</text>
        </svg>
      );

    // 14. Student / Shala Samvad & Board Results
    case 'student-samvad':
      return (
        <svg viewBox="0 0 40 40" fill="none" className={className} aria-hidden="true">
          <rect x="2.5" y="2.5" width="35" height="35" rx="10" fill="#0D9488" />
          <rect x="5" y="5" width="30" height="30" rx="7.5" fill="#F0FDFA" />
          <path d="M20 9.5L9.5 14.2 20 19l10.5-4.8L20 9.5z" fill="#0F766E" />
          <path d="M13.5 16.5v4.5c0 2 3 3.4 6.5 3.4s6.5-1.4 6.5-3.4v-4.5" stroke="#0F766E" strokeWidth="2" fill="#CCFBF1" />
          <rect x="8.5" y="26.5" width="23" height="5.8" rx="2.9" fill="#0F766E" />
          <text x="20" y="30.8" textAnchor="middle" fill="#FFFFFF" fontSize="4.2" fontWeight="800" fontFamily="sans-serif">STUDENT</text>
        </svg>
      );

    // 15. RajPSP Private School Portal
    case 'rajpsp':
      return (
        <svg viewBox="0 0 40 40" fill="none" className={className} aria-hidden="true">
          <rect x="2.5" y="2.5" width="35" height="35" rx="9" fill="#4338CA" />
          <rect x="5.5" y="5.5" width="29" height="29" rx="6.5" fill="#EEF2FF" />
          <path d="M12 22.5V15l8-4 8 4v7.5H12z" fill="#4F46E5" />
          <rect x="18" y="17.5" width="4" height="5" fill="#FFFFFF" />
          <rect x="9.5" y="25" width="21" height="6.2" rx="3.1" fill="#312E81" />
          <text x="20" y="29.6" textAnchor="middle" fill="#E0E7FF" fontSize="4.9" fontWeight="900" fontFamily="sans-serif">RAJPSP</text>
        </svg>
      );

    // 16. Gyan Sankalp Portal
    case 'gyan-sankalp':
      return (
        <svg viewBox="0 0 40 40" fill="none" className={className} aria-hidden="true">
          <circle cx="20" cy="20" r="17.5" fill="#B45309" />
          <circle cx="20" cy="20" r="14.5" fill="#FFFBEB" />
          <path d="M20 9.5a6.5 6.5 0 00-4.2 11.4V23h8.4v-2.1A6.5 6.5 0 0020 9.5z" fill="#F59E0B" />
          <rect x="16.5" y="24" width="7" height="2.2" rx="1" fill="#92400E" />
          <rect x="10" y="27.5" width="20" height="5.5" rx="2.75" fill="#78350F" />
          <text x="20" y="31.5" textAnchor="middle" fill="#FEF3C7" fontSize="4.5" fontWeight="800" fontFamily="sans-serif">GYAN</text>
        </svg>
      );

    // 17. DIKSHA Rajasthan
    case 'diksha':
      return (
        <svg viewBox="0 0 40 40" fill="none" className={className} aria-hidden="true">
          <rect x="2.5" y="2.5" width="35" height="35" rx="9" fill="#0F172A" />
          <circle cx="20" cy="15.5" r="7" fill="#38BDF8" />
          <path d="M16.5 15.5l2.5 2.5 4.8-4.8" stroke="#FFFFFF" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
          <rect x="9" y="25.5" width="22" height="6.2" rx="3.1" fill="#0284C7" />
          <text x="20" y="30.1" textAnchor="middle" fill="#FFFFFF" fontSize="4.8" fontWeight="900" fontFamily="sans-serif">DIKSHA</text>
        </svg>
      );

    // 18. ShalaDarpan Server Mirror Badge (SD1-SD4)
    case 'sd-server':
      return (
        <svg viewBox="0 0 40 40" fill="none" className={className} aria-hidden="true">
          <rect x="2.5" y="2.5" width="35" height="35" rx="9" fill="#0369A1" />
          <rect x="7" y="8.5" width="26" height="6.5" rx="2" fill="#E0F2FE" />
          <rect x="7" y="17" width="26" height="6.5" rx="2" fill="#BAE6FD" />
          <rect x="7" y="25.5" width="26" height="6.5" rx="2" fill="#7DD3FC" />
          <circle cx="11" cy="11.75" r="1.4" fill="#16A34A" />
          <circle cx="11" cy="20.25" r="1.4" fill="#16A34A" />
          <circle cx="11" cy="28.75" r="1.4" fill="#16A34A" />
        </svg>
      );

    // Fallback generic Rajasthan Govt Portal Seal
    default:
      return (
        <svg viewBox="0 0 40 40" fill="none" className={className} aria-hidden="true">
          <circle cx="20" cy="20" r="17.5" fill="#0F5247" />
          <circle cx="20" cy="20" r="13.5" fill="#FFFFFF" />
          <circle cx="20" cy="20" r="8" fill="#F59E0B" />
          <text x="20" y="22.8" textAnchor="middle" fill="#FFFFFF" fontSize="7.5" fontWeight="900" fontFamily="sans-serif">GOV</text>
        </svg>
      );
  }
}
