import type { TileIconKey } from '../types/portal';

/**
 * Rich, multi-color flat-3D Fluent-style SVG icons modeled on crisp modern
 * Indian education & utility launcher tiles (vibrant fills, subtle highlights,
 * zero external image dependency, sharp at every DPI).
 */
export function RichTileSvg({ icon, className = 'h-7 w-7' }: { icon: TileIconKey; className?: string }) {
  switch (icon) {
    // 1. School / PEEO / Principal — Emerald pitched-roof schoolhouse (matching screenshot)
    case 'school':
      return (
        <svg viewBox="0 0 36 36" fill="none" className={className} aria-hidden="true">
          <path d="M18 4.5L4.5 14.5h27L18 4.5z" fill="#059669" />
          <path d="M18 4.5L31.5 14.5H18V4.5z" fill="#047857" />
          <rect x="7" y="14" width="22" height="17" rx="2" fill="#10B981" />
          <rect x="18" y="14" width="11" height="17" rx="1" fill="#059669" opacity="0.45" />
          <rect x="10" y="17.5" width="4" height="4" rx="0.8" fill="#D1FAE5" />
          <rect x="22" y="17.5" width="4" height="4" rx="0.8" fill="#A7F3D0" />
          <rect x="15.2" y="22.5" width="5.6" height="8.5" rx="1.2" fill="#064E3B" />
          <circle cx="18" cy="11.2" r="2" fill="#FEF3C7" />
          <rect x="4" y="30" width="28" height="2.4" rx="1.2" fill="#065F46" />
        </svg>
      );

    // 2. Graduation / Teacher — Golden-amber mortarboard cap with tassel (matching screenshot)
    case 'graduation':
      return (
        <svg viewBox="0 0 36 36" fill="none" className={className} aria-hidden="true">
          <path d="M9.5 17.5v7c0 2.4 3.8 4.5 8.5 4.5s8.5-2.1 8.5-4.5v-7l-8.5 4-8.5-4z" fill="#D97706" />
          <path d="M18 21.5l8.5-4v7c0 2.4-3.8 4.5-8.5 4.5v-7.5z" fill="#B45309" />
          <path d="M18 7.5L3.5 14.5 18 21.5l14.5-7L18 7.5z" fill="#F59E0B" />
          <path d="M18 7.5l14.5 7L18 21.5V7.5z" fill="#FBBF24" />
          <path d="M29.5 16v8.5" stroke="#B45309" strokeWidth="2" strokeLinecap="round" />
          <circle cx="29.5" cy="25.5" r="2.2" fill="#EA580C" />
          <circle cx="18" cy="14.5" r="1.8" fill="#FEF3C7" />
        </svg>
      );

    // 3. Briefcase / Work Incharge — Royal indigo-blue briefcase (matching screenshot)
    case 'briefcase':
      return (
        <svg viewBox="0 0 36 36" fill="none" className={className} aria-hidden="true">
          <path d="M13 11.5V9a2.5 2.5 0 012.5-2.5h5A2.5 2.5 0 0123 9v2.5" stroke="#3730A3" strokeWidth="2.6" strokeLinecap="round" />
          <rect x="5" y="11" width="26" height="19.5" rx="4" fill="#4F46E5" />
          <path d="M5 15a4 4 0 014-4h18a4 4 0 014 4v3.5a2 2 0 01-2 2H7a2 2 0 01-2-2V15z" fill="#6366F1" />
          <rect x="14.5" y="18" width="7" height="4.5" rx="1.2" fill="#FDE68A" />
          <rect x="16.5" y="19.5" width="3" height="1.5" rx="0.6" fill="#B45309" />
        </svg>
      );

    // 4. Calendar / Shivira / Timetable — White calendar with vivid blue top bar & checkmark (matching screenshot)
    case 'calendar':
      return (
        <svg viewBox="0 0 36 36" fill="none" className={className} aria-hidden="true">
          <rect x="5.5" y="7.5" width="25" height="23.5" rx="4.5" fill="#EFF6FF" stroke="#BFDBFE" strokeWidth="1.2" />
          <path d="M5.5 12a4.5 4.5 0 014.5-4.5h16a4.5 4.5 0 014.5 4.5v3h-25v-3z" fill="#2563EB" />
          <rect x="11" y="4.5" width="3" height="6" rx="1.5" fill="#1D4ED8" />
          <rect x="22" y="4.5" width="3" height="6" rx="1.5" fill="#1D4ED8" />
          <path d="M13 22.8l3.5 3.5 6.8-7" stroke="#2563EB" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );

    // 5. Calculator / 7th & 8th CPC — Vivid blue rounded calculator with dark LCD & keypad (matching screenshot)
    case 'calculator':
      return (
        <svg viewBox="0 0 36 36" fill="none" className={className} aria-hidden="true">
          <rect x="7" y="4.5" width="22" height="27" rx="4.5" fill="#0284C7" />
          <rect x="7" y="4.5" width="22" height="25.5" rx="4.5" fill="#0EA5E9" />
          <rect x="10.5" y="8" width="15" height="6.5" rx="1.8" fill="#0F172A" />
          <rect x="19" y="10.2" width="4.5" height="2.2" rx="0.8" fill="#38BDF8" />
          <circle cx="12.5" cy="19" r="1.7" fill="#FFFFFF" />
          <circle cx="18" cy="19" r="1.7" fill="#FFFFFF" />
          <circle cx="23.5" cy="19" r="1.7" fill="#FDE047" />
          <circle cx="12.5" cy="23.8" r="1.7" fill="#FFFFFF" />
          <circle cx="18" cy="23.8" r="1.7" fill="#FFFFFF" />
          <circle cx="23.5" cy="23.8" r="1.7" fill="#FDE047" />
          <rect x="10.8" y="27.2" width="8.8" height="2.2" rx="1.1" fill="#E0F2FE" />
          <circle cx="23.5" cy="28.3" r="1.5" fill="#F97316" />
        </svg>
      );

    // 6. Utensils / Mid-Day Meal — Sunny golden plate with fork & spoon (matching screenshot)
    case 'utensils':
      return (
        <svg viewBox="0 0 36 36" fill="none" className={className} aria-hidden="true">
          <circle cx="18" cy="18.5" r="12.5" fill="#F59E0B" />
          <circle cx="18" cy="18.5" r="10.2" fill="#FBBF24" />
          <circle cx="18" cy="18.5" r="7.5" fill="#FDE68A" opacity="0.5" />
          {/* Fork */}
          <path d="M12.5 9.5v6.5m2-6.5v6.5m2-6.5v6.5c0 2-1.5 3-2 3v8.5" stroke="#1E293B" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" />
          {/* Spoon */}
          <ellipse cx="22.8" cy="13.5" rx="2.4" ry="3.8" fill="#1E293B" />
          <path d="M22.8 17v10.5" stroke="#1E293B" strokeWidth="2.1" strokeLinecap="round" />
        </svg>
      );

    // 7. Trending Up / Annual Increment — Colorful teal/red/blue candlestick chart (matching screenshot)
    case 'trending-up':
      return (
        <svg viewBox="0 0 36 36" fill="none" className={className} aria-hidden="true">
          <path d="M10.5 9v18" stroke="#0284C7" strokeWidth="1.8" strokeLinecap="round" />
          <rect x="8" y="14" width="5" height="9" rx="1.5" fill="#0EA5E9" />
          <path d="M18 6.5v22" stroke="#DC2626" strokeWidth="1.8" strokeLinecap="round" />
          <rect x="15.5" y="10.5" width="5" height="12" rx="1.5" fill="#EF4444" />
          <path d="M25.5 11v17" stroke="#0D9488" strokeWidth="1.8" strokeLinecap="round" />
          <rect x="23" y="15.5" width="5" height="8.5" rx="1.5" fill="#14B8A6" />
        </svg>
      );

    // 8. Award / Exam / Bonus — Golden star medallion with crimson ribbons (matching screenshot)
    case 'award':
      return (
        <svg viewBox="0 0 36 36" fill="none" className={className} aria-hidden="true">
          <path d="M13 22l-3 10 5-2.5 3 2.5v-10h-5z" fill="#DC2626" />
          <path d="M23 22l3 10-5-2.5-3 2.5v-10h5z" fill="#EF4444" />
          <circle cx="18" cy="15" r="10" fill="#F59E0B" />
          <circle cx="18" cy="15" r="7.8" fill="#FBBF24" />
          <path d="M18 9.8l1.6 3.3 3.6.5-2.6 2.5.6 3.6L18 18l-3.2 1.7.6-3.6-2.6-2.5 3.6-.5L18 9.8z" fill="#B45309" />
        </svg>
      );

    // 9. Wallet / Useful Tools / DDO Budget — Warm leather wallet with green note (matching screenshot)
    case 'wallet':
      return (
        <svg viewBox="0 0 36 36" fill="none" className={className} aria-hidden="true">
          <rect x="9" y="7" width="18" height="10" rx="2.5" fill="#10B981" />
          <rect x="12" y="9" width="12" height="4" rx="1" fill="#A7F3D0" opacity="0.6" />
          <rect x="5.5" y="11.5" width="25" height="18.5" rx="4.5" fill="#D97706" />
          <rect x="5.5" y="11.5" width="25" height="16.5" rx="4.5" fill="#EA580C" opacity="0.35" />
          <path d="M22 18h8.5v5.5H22a2.75 2.75 0 110-5.5z" fill="#F59E0B" />
          <circle cx="23.2" cy="20.75" r="1.5" fill="#FEF3C7" />
        </svg>
      );

    // 10. Settings / School Setting — Brushed teal-blue 3D gear with gold core
    case 'settings':
      return (
        <svg viewBox="0 0 36 36" fill="none" className={className} aria-hidden="true">
          <path
            d="M15.4 5.5h5.2l.8 3.2c.9.3 1.8.7 2.6 1.1l2.9-1.6 3.7 3.7-1.6 2.9c.5.8.8 1.7 1.1 2.6l3.2.8v5.2l-3.2.8c-.3.9-.7 1.8-1.1 2.6l1.6 2.9-3.7 3.7-2.9-1.6c-.8.5-1.7.8-2.6 1.1l-.8 3.2h-5.2l-.8-3.2c-.9-.3-1.8-.7-2.6-1.1l-2.9 1.6-3.7-3.7 1.6-2.9c-.5-.8-.8-1.7-1.1-2.6l-3.2-.8v-5.2l3.2-.8c.3-.9.7-1.8 1.1-2.6L5.4 12l3.7-3.7 2.9 1.6c.8-.5 1.7-.8 2.6-1.1l.8-3.3z"
            fill="#0D9488"
          />
          <circle cx="18" cy="18" r="6.8" fill="#FFFFFF" />
          <circle cx="18" cy="18" r="3.6" fill="#F59E0B" />
        </svg>
      );

    // 11. Landmark / Office / DDO — Classic treasury building with indigo roof & gold base
    case 'landmark':
      return (
        <svg viewBox="0 0 36 36" fill="none" className={className} aria-hidden="true">
          <path d="M18 5L4.5 12.5h27L18 5z" fill="#4338CA" />
          <rect x="6" y="12.5" width="24" height="2.6" rx="1" fill="#6366F1" />
          <rect x="8.5" y="15" width="3.5" height="11" rx="0.8" fill="#818CF8" />
          <rect x="16.25" y="15" width="3.5" height="11" rx="0.8" fill="#818CF8" />
          <rect x="24" y="15" width="3.5" height="11" rx="0.8" fill="#818CF8" />
          <rect x="5" y="26" width="26" height="2.5" rx="1" fill="#4338CA" />
          <rect x="3.5" y="28.5" width="29" height="2.8" rx="1.2" fill="#F59E0B" />
          <circle cx="18" cy="9.5" r="1.5" fill="#FDE68A" />
        </svg>
      );

    // 12. File Spreadsheet / Formats — Lush emerald Excel sheet with crisp white cells
    case 'file-spreadsheet':
      return (
        <svg viewBox="0 0 36 36" fill="none" className={className} aria-hidden="true">
          <path d="M8 5.5A2.5 2.5 0 0110.5 3H22l7 7v20.5a2.5 2.5 0 01-2.5 2.5h-16A2.5 2.5 0 018 30.5v-25z" fill="#10B981" />
          <path d="M22 3v5a2 2 0 002 2h5L22 3z" fill="#047857" />
          <rect x="11.5" y="14" width="13" height="13.5" rx="1.5" fill="#FFFFFF" />
          <path d="M11.5 18.5h13M11.5 23h13M17.5 14v13.5" stroke="#10B981" strokeWidth="1.4" />
        </svg>
      );

    // 13. File Check / Orders & Applications — Clean document with emerald verification badge
    case 'file-check':
      return (
        <svg viewBox="0 0 36 36" fill="none" className={className} aria-hidden="true">
          <path d="M7.5 5.5A2.5 2.5 0 0110 3h11.5l7 7v20.5A2.5 2.5 0 0126 33H10a2.5 2.5 0 01-2.5-2.5v-25z" fill="#E0F2FE" stroke="#7DD3FC" strokeWidth="1.2" />
          <path d="M21.5 3v5a2 2 0 002 2h5L21.5 3z" fill="#0284C7" />
          <rect x="11.5" y="12.5" width="10" height="2.2" rx="1.1" fill="#0284C7" />
          <rect x="11.5" y="17.2" width="12.5" height="2.2" rx="1.1" fill="#38BDF8" />
          <rect x="11.5" y="21.8" width="8" height="2.2" rx="1.1" fill="#38BDF8" />
          <circle cx="25.5" cy="25.5" r="6.2" fill="#10B981" />
          <path d="M22.8 25.5l1.9 1.9 3.6-3.7" stroke="#FFFFFF" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );

    // 14. Book / Blogs / Lesson Plan — Vivid blue hardcover book with golden pages & red ribbon
    case 'book':
      return (
        <svg viewBox="0 0 36 36" fill="none" className={className} aria-hidden="true">
          <rect x="7" y="5" width="22" height="26" rx="3.5" fill="#0284C7" />
          <rect x="10.5" y="5" width="18.5" height="26" rx="2.5" fill="#0EA5E9" />
          <rect x="12.5" y="25.5" width="14" height="3.2" rx="1.2" fill="#E0F2FE" />
          <rect x="13.5" y="10" width="11" height="2.4" rx="1.2" fill="#FFFFFF" />
          <rect x="13.5" y="14.5" width="8" height="2.2" rx="1.1" fill="#BAE6FD" />
          <path d="M22 5v9.5l-2.5-1.8L17 14.5V5h5z" fill="#EF4444" />
        </svg>
      );

    // 15. YouTube / Videos — Vibrant crimson rounded play icon
    case 'youtube':
      return (
        <svg viewBox="0 0 36 36" fill="none" className={className} aria-hidden="true">
          <rect x="4" y="8" width="28" height="20" rx="6" fill="#EF4444" />
          <rect x="4" y="8" width="28" height="10" rx="6" fill="#F87171" opacity="0.28" />
          <path d="M15 13.3l9.2 4.7-9.2 4.7v-9.4z" fill="#FFFFFF" />
        </svg>
      );

    // 16. Message Square / Suggestions — Warm amber-orange speech bubble
    case 'message-square':
      return (
        <svg viewBox="0 0 36 36" fill="none" className={className} aria-hidden="true">
          <path d="M6 9a4 4 0 014-4h16a4 4 0 014 4v13a4 4 0 01-4 4H14l-6 5v-5.5A3.5 3.5 0 016 22V9z" fill="#F59E0B" />
          <path d="M6 9a4 4 0 014-4h16a4 4 0 014 4v5H6V9z" fill="#FBBF24" opacity="0.55" />
          <circle cx="13" cy="15.5" r="2" fill="#FFFFFF" />
          <circle cx="18" cy="15.5" r="2" fill="#FFFFFF" />
          <circle cx="23" cy="15.5" r="2" fill="#FFFFFF" />
        </svg>
      );

    // 17. Wrench / Tools — Dual-tone wrench & warm orange handle
    case 'wrench':
      return (
        <svg viewBox="0 0 36 36" fill="none" className={className} aria-hidden="true">
          <path
            d="M27.6 10.6a6.2 6.2 0 01-7.8 7.8l-8.4 8.4a2.8 2.8 0 01-4-4l8.4-8.4a6.2 6.2 0 017.8-7.8l-3.3 3.3 2.5 2.5 3.3-3.3a6 6 0 011.5 1.5z"
            fill="#F97316"
          />
          <path d="M15.8 16.2l-8.4 8.4a2.8 2.8 0 004 4l8.4-8.4-4-4z" fill="#EA580C" />
          <circle cx="9.6" cy="26.4" r="1.4" fill="#FEF3C7" />
        </svg>
      );

    // 18. Database / Local Data Hub — Glossy stacked teal cylinders
    case 'database':
      return (
        <svg viewBox="0 0 36 36" fill="none" className={className} aria-hidden="true">
          <path d="M7 22v5.5c0 2.5 4.9 4.5 11 4.5s11-2 11-4.5V22H7z" fill="#0F766E" />
          <path d="M7 15.5v6.5c0 2.5 4.9 4.5 11 4.5s11-2 11-4.5v-6.5H7z" fill="#0D9488" />
          <path d="M7 9.5v6c0 2.5 4.9 4.5 11 4.5s11-2 11-4.5v-6H7z" fill="#14B8A6" />
          <ellipse cx="18" cy="9.5" rx="11" ry="4.5" fill="#5EEAD4" />
          <circle cx="24" cy="17.5" r="1.4" fill="#FEF08A" />
          <circle cx="24" cy="24" r="1.4" fill="#A7F3D0" />
        </svg>
      );

    // 19. Table / Seating Plan / Matrix — Vivid blue header grid
    case 'table':
      return (
        <svg viewBox="0 0 36 36" fill="none" className={className} aria-hidden="true">
          <rect x="5" y="6.5" width="26" height="23" rx="4" fill="#EFF6FF" stroke="#93C5FD" strokeWidth="1.4" />
          <path d="M5 10.5a4 4 0 014-4h18a4 4 0 014 4v3H5v-3z" fill="#0284C7" />
          <rect x="8.5" y="16.5" width="5.5" height="4" rx="1" fill="#38BDF8" />
          <rect x="15.5" y="16.5" width="5.5" height="4" rx="1" fill="#34D399" />
          <rect x="22.5" y="16.5" width="5" height="4" rx="1" fill="#FBBF24" />
          <rect x="8.5" y="22.5" width="5.5" height="4" rx="1" fill="#818CF8" />
          <rect x="15.5" y="22.5" width="5.5" height="4" rx="1" fill="#38BDF8" />
          <rect x="22.5" y="22.5" width="5" height="4" rx="1" fill="#34D399" />
        </svg>
      );

    // 20. Shield / Verification / Medical / SIPF — Glossy emerald-teal security shield
    case 'shield':
      return (
        <svg viewBox="0 0 36 36" fill="none" className={className} aria-hidden="true">
          <path d="M18 4.5L7 9v8.5c0 7 4.7 12.6 11 14.5 6.3-1.9 11-7.5 11-14.5V9L18 4.5z" fill="#10B981" />
          <path d="M18 4.5V32c6.3-1.9 11-7.5 11-14.5V9L18 4.5z" fill="#059669" />
          <path d="M13.2 18.2l3.3 3.3 6.5-6.6" stroke="#FFFFFF" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );

    // 21. Users / Staff / Students — Friendly dual-tone silhouettes
    case 'users':
      return (
        <svg viewBox="0 0 36 36" fill="none" className={className} aria-hidden="true">
          <circle cx="24" cy="13.5" r="4.2" fill="#0EA5E9" />
          <path d="M17.5 28.5c0-3.6 2.9-6.5 6.5-6.5s6.5 2.9 6.5 6.5v1h-13v-1z" fill="#0284C7" />
          <circle cx="13.5" cy="12" r="5" fill="#4F46E5" />
          <path d="M5.5 29c0-4.4 3.6-8 8-8s8 3.6 8 8v1.2h-16V29z" fill="#6366F1" />
        </svg>
      );

    // 22. Clock / Age & Retirement — Crisp teal bezel clock with gold/coral hands
    case 'clock':
      return (
        <svg viewBox="0 0 36 36" fill="none" className={className} aria-hidden="true">
          <circle cx="18" cy="18" r="13" fill="#0D9488" />
          <circle cx="18" cy="18" r="10.2" fill="#FFFFFF" />
          <path d="M18 11.5V18l4.5 2.8" stroke="#0F172A" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
          <circle cx="18" cy="18" r="1.8" fill="#F97316" />
        </svg>
      );

    // 23. Percent / Exam Grade — Vibrant amber-coral badge
    case 'percent':
      return (
        <svg viewBox="0 0 36 36" fill="none" className={className} aria-hidden="true">
          <rect x="5" y="5" width="26" height="26" rx="8" fill="#F97316" />
          <path d="M12.5 23.5l11-11" stroke="#FFFFFF" strokeWidth="2.8" strokeLinecap="round" />
          <circle cx="13" cy="13" r="2.6" fill="#FEF08A" />
          <circle cx="23" cy="23" r="2.6" fill="#FEF08A" />
        </svg>
      );

    // 24. Bus / Transport Voucher — Bright school bus
    case 'bus':
      return (
        <svg viewBox="0 0 36 36" fill="none" className={className} aria-hidden="true">
          <rect x="6" y="7" width="24" height="19.5" rx="4.5" fill="#F59E0B" />
          <rect x="9" y="10.5" width="18" height="8" rx="2" fill="#BAE6FD" />
          <path d="M18 10.5v8" stroke="#0284C7" strokeWidth="1.6" />
          <circle cx="11" cy="22.5" r="1.7" fill="#FFFFFF" />
          <circle cx="25" cy="22.5" r="1.7" fill="#FFFFFF" />
          <rect x="8.5" y="26.5" width="4.5" height="3.5" rx="1.4" fill="#1E293B" />
          <rect x="23" y="26.5" width="4.5" height="3.5" rx="1.4" fill="#1E293B" />
        </svg>
      );

    // 25. CPU / Smart ICT / Scripts — Indigo microchip with cyan core & gold pins
    case 'cpu':
      return (
        <svg viewBox="0 0 36 36" fill="none" className={className} aria-hidden="true">
          <path d="M13 5v4m5-4v4m5-4v4M13 27v4m5-4v4m5-4v4M5 13h4m-4 5h4m-4 5h4M27 13h4m-4 5h4m-4 5h4" stroke="#F59E0B" strokeWidth="2.2" strokeLinecap="round" />
          <rect x="8.5" y="8.5" width="19" height="19" rx="4" fill="#4F46E5" />
          <rect x="13" y="13" width="10" height="10" rx="2" fill="#38BDF8" />
          <circle cx="18" cy="18" r="2.2" fill="#FFFFFF" />
        </svg>
      );

    // 26. Mail / Invitation Maker — Festive rose-gold envelope
    case 'mail':
      return (
        <svg viewBox="0 0 36 36" fill="none" className={className} aria-hidden="true">
          <rect x="4.5" y="8" width="27" height="20" rx="4" fill="#F43F5E" />
          <path d="M6 10l12 9 12-9" stroke="#FFE4E6" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
          <circle cx="18" cy="18.5" r="2.8" fill="#FDE047" />
        </svg>
      );

    // 27. Bar Chart / Store Register / Analytics — Tri-color ascending bars
    case 'bar-chart':
      return (
        <svg viewBox="0 0 36 36" fill="none" className={className} aria-hidden="true">
          <rect x="6.5" y="19" width="6" height="11" rx="2" fill="#0EA5E9" />
          <rect x="15" y="13" width="6" height="17" rx="2" fill="#10B981" />
          <rect x="23.5" y="7" width="6" height="23" rx="2" fill="#F59E0B" />
          <rect x="4.5" y="29" width="27" height="2.2" rx="1.1" fill="#334155" />
        </svg>
      );

    // 28. Sparkles / 8th CPC / Activities — Radiant gold & coral stars
    case 'sparkles':
      return (
        <svg viewBox="0 0 36 36" fill="none" className={className} aria-hidden="true">
          <path d="M16 4l2.8 8.2L27 15l-8.2 2.8L16 26l-2.8-8.2L5 15l8.2-2.8L16 4z" fill="#F59E0B" />
          <path d="M26.5 19l1.4 4.1 4.1 1.4-4.1 1.4-1.4 4.1-1.4-4.1-4.1-1.4 4.1-1.4 1.4-4.1z" fill="#F97316" />
          <circle cx="27" cy="9" r="2.2" fill="#FDE047" />
        </svg>
      );

    // 29. Globe / Web / Portals — Vivid ocean blue & emerald globe
    case 'globe':
      return (
        <svg viewBox="0 0 36 36" fill="none" className={className} aria-hidden="true">
          <circle cx="18" cy="18" r="12.5" fill="#0284C7" />
          <path d="M10 13.5c2-1.8 5.2-1.5 6.8.5 1.2 1.5.5 3.6-1 4.5-1.5.9-2.2 2.6-1.5 4.2.6 1.3-1 2.8-2.6 2-3-1.5-4-7.6-1.7-11.2z" fill="#10B981" />
          <path d="M22.5 10c2.5 1.2 4.5 4 4.2 7.2-.3 2.8-2.4 4.5-4.5 4.2-1.6-.2-2.6-2-1.8-3.6.7-1.4.2-3-1-4-1.2-1-.6-3.8 3.1-3.8z" fill="#34D399" />
          <ellipse cx="18" cy="18" rx="12.5" ry="4.5" stroke="#BAE6FD" strokeWidth="1.2" opacity="0.6" />
        </svg>
      );

    // 30. Bell / Notifications / Circulars — Golden bell with crimson badge
    case 'bell':
      return (
        <svg viewBox="0 0 36 36" fill="none" className={className} aria-hidden="true">
          <path d="M18 6a8.5 8.5 0 00-8.5 8.5v5.8L7 24.5h22l-2.5-4.2v-5.8A8.5 8.5 0 0018 6z" fill="#F59E0B" />
          <circle cx="18" cy="27.5" r="2.8" fill="#B45309" />
          <circle cx="26" cy="10.5" r="3.6" fill="#EF4444" stroke="#FFFFFF" strokeWidth="1.4" />
        </svg>
      );
  }
}
