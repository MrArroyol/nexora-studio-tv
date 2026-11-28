import React, { useEffect, useState } from 'react';
import QRCode from 'qrcode';

export default function QrCodeBox({ value, size = 124, label = '' }) {
  const [dataUrl, setDataUrl] = useState('');

  useEffect(() => {
    let active = true;
    if (!value) {
      setDataUrl('');
      return;
    }
    QRCode.toDataURL(value, {
      width: size * 2,
      margin: 1,
      color: {
        dark: '#06101f',
        light: '#ffffff',
      },
    })
      .then((url) => {
        if (active) setDataUrl(url);
      })
      .catch(() => {
        if (active) setDataUrl('');
      });

    return () => {
      active = false;
    };
  }, [value, size]);

  if (!dataUrl) return null;

  return (
    <div className="inline-flex flex-col items-center gap-1.5 rounded-2xl bg-white/95 p-2.5 shadow-xl shadow-black/40">
      <img
        src={dataUrl}
        alt={label || 'Código QR'}
        style={{ width: size, height: size }}
        className="rounded-lg block"
      />
      {label ? (
        <span className="max-w-[140px] text-center text-[11px] font-semibold leading-tight text-slate-900">
          {label}
        </span>
      ) : null}
    </div>
  );
}
