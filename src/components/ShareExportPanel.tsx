import React, { useEffect, useMemo, useRef, useState } from 'react';
import QRCode from 'qrcode';
import { Check, Copy, Download, Link2, QrCode } from 'lucide-react';
import { CrispNotionThemeV5, ProfileState } from '../types';
import {
  encodeShareUrl,
  formatSafeUrl,
  generateNotionMarkdown,
} from '../utils/profileUtils';

interface ShareExportPanelProps {
  profile: ProfileState;
  theme: CrispNotionThemeV5;
}

export const ShareExportPanel: React.FC<ShareExportPanelProps> = ({
  profile,
  theme,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [qrTargetMode, setQrTargetMode] = useState<'share' | 'website'>(
    'share'
  );
  const [copiedLink, setCopiedLink] = useState(false);
  const [copiedMd, setCopiedMd] = useState(false);
  const [qrError, setQrError] = useState<string | null>(null);

  const shareUrl = useMemo(
    () => encodeShareUrl(profile, theme),
    [profile, theme]
  );

  const websiteUrl = useMemo(
    () =>
      profile.website.trim()
        ? formatSafeUrl(profile.website)
        : shareUrl,
    [profile.website, shareUrl]
  );

  const activeQrValue = qrTargetMode === 'website' ? websiteUrl : shareUrl;

  const markdownOutput = useMemo(
    () => generateNotionMarkdown(profile),
    [profile]
  );

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    setQrError(null);
    QRCode.toCanvas(
      canvas,
      activeQrValue,
      {
        width: 220,
        margin: 2,
        errorCorrectionLevel: 'M',
        color: {
          dark: '#1C1917',
          light: '#FFFFFF',
        },
      },
      (err) => {
        if (err) {
          setQrError('QR data exceeded capacity. Try shortening your bio or using Website URL mode.');
        }
      }
    );
  }, [activeQrValue]);

  const handleCopyShareLink = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 1600);
    } catch {
      // Ignore clipboard failure
    }
  };

  const handleDownloadQrPng = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const dataUrl = canvas.toDataURL('image/png');
    const a = document.createElement('a');
    a.href = dataUrl;
    const slug = (profile.handle || profile.displayName || 'profile')
      .replace(/[^a-zA-Z0-9_-]+/g, '')
      .toLowerCase();
    a.download = `${slug || 'notion-profile'}-qr.png`;
    a.click();
  };

  const handleCopyMarkdown = async () => {
    try {
      await navigator.clipboard.writeText(markdownOutput);
      setCopiedMd(true);
      setTimeout(() => setCopiedMd(false), 1600);
    } catch {
      // Ignore clipboard failure
    }
  };

  const handleDownloadMarkdown = () => {
    const blob = new Blob([markdownOutput], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    const slug = (profile.handle || profile.displayName || 'notion-profile')
      .replace(/[^a-zA-Z0-9_-]+/g, '')
      .toLowerCase();
    a.download = `${slug || 'notion-profile'}.md`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-8">
      {/* Shareable Profile Link & Offline QR Code */}
      <section className="space-y-4">
        <div className="border-b border-stone-200 pb-3">
          <h3 className="text-base font-semibold text-stone-900">
            Shareable Profile Link &amp; Offline QR Code
          </h3>
          <p className="text-xs text-stone-500">
            Encodes your profile state and active theme into a self-contained URL and downloadable PNG QR code.
          </p>
        </div>

        <div className="space-y-2">
          <label className="block text-xs font-medium text-stone-700">
            Encoded Share URL
          </label>
          <div className="flex flex-col gap-2 sm:flex-row">
            <div className="flex flex-1 items-center gap-2 rounded-lg border border-stone-200 bg-stone-50 px-3 py-2">
              <Link2 className="h-3.5 w-3.5 shrink-0 text-stone-400" />
              <input
                type="text"
                readOnly
                value={shareUrl}
                onFocus={(e) => e.currentTarget.select()}
                className="w-full bg-transparent font-mono text-xs text-stone-700 focus:outline-none"
              />
            </div>
            <button
              type="button"
              onClick={handleCopyShareLink}
              className="inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-lg bg-stone-900 px-4 py-2 text-xs font-medium text-white transition-colors hover:bg-stone-800 whitespace-nowrap shrink-0"
            >
              {copiedLink ? (
                <>
                  <Check className="h-3.5 w-3.5" />
                  Link Copied
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5" />
                  Copy Share Link
                </>
              )}
            </button>
          </div>
          {profile.avatarDataUrl && (
            <p className="text-[11px] text-stone-500">
              Uploaded image avatars stay in local browser storage so share links remain compact and QR-scannable.
            </p>
          )}
        </div>

        {/* Offline QR Card */}
        <div className="flex flex-col items-start gap-5 rounded-xl border border-stone-200 bg-white p-5 sm:flex-row sm:items-center">
          <div className="shrink-0 rounded-lg border border-stone-200 bg-white p-2">
            <canvas
              ref={canvasRef}
              aria-label="Offline QR code for profile"
              className="block h-[180px] w-[180px]"
            />
          </div>

          <div className="flex-1 space-y-3">
            <div className="flex items-center gap-2 text-sm font-semibold text-stone-900">
              <QrCode className="h-4 w-4 text-stone-700" />
              Offline PNG QR Code
            </div>

            <div className="flex rounded-lg border border-stone-200 bg-stone-100 p-1">
              <button
                type="button"
                onClick={() => setQrTargetMode('share')}
                className={`flex-1 rounded-md px-2.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                  qrTargetMode === 'share'
                    ? 'bg-white text-stone-900 shadow-xs'
                    : 'text-stone-600 hover:text-stone-900'
                }`}
              >
                Shareable State Link
              </button>
              <button
                type="button"
                onClick={() => setQrTargetMode('website')}
                className={`flex-1 rounded-md px-2.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                  qrTargetMode === 'website'
                    ? 'bg-white text-stone-900 shadow-xs'
                    : 'text-stone-600 hover:text-stone-900'
                }`}
              >
                Primary Website URL
              </button>
            </div>

            {qrError ? (
              <p className="text-xs text-red-700">{qrError}</p>
            ) : (
              <p className="text-xs text-stone-500">
                Generated 100% locally in your browser with zero external requests.
              </p>
            )}

            <button
              type="button"
              onClick={handleDownloadQrPng}
              disabled={Boolean(qrError)}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-stone-300 bg-white px-4 py-2 text-xs font-medium text-stone-900 transition-colors hover:bg-stone-50 disabled:opacity-40 whitespace-nowrap shrink-0"
            >
              <Download className="h-3.5 w-3.5" />
              Download PNG QR
            </button>
          </div>
        </div>
      </section>

      {/* Notion Markdown Export */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-stone-200 pb-3">
          <div>
            <h3 className="text-base font-semibold text-stone-900">
              Notion Markdown Export
            </h3>
            <p className="text-xs text-stone-500">
              Formatted profile, 5-platform character-fitted bios, and link blocks ready to paste into Notion.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleCopyMarkdown}
              className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-stone-200 bg-white px-3 py-1.5 text-xs font-medium text-stone-800 hover:bg-stone-50 whitespace-nowrap shrink-0"
            >
              {copiedMd ? (
                <>
                  <Check className="h-3.5 w-3.5 text-emerald-700" />
                  Copied
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5" />
                  Copy Markdown
                </>
              )}
            </button>
            <button
              type="button"
              onClick={handleDownloadMarkdown}
              className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg bg-stone-900 px-3 py-1.5 text-xs font-medium text-white hover:bg-stone-800 whitespace-nowrap shrink-0"
            >
              <Download className="h-3.5 w-3.5" />
              Download .md
            </button>
          </div>
        </div>

        <pre className="max-h-[360px] overflow-auto rounded-xl border border-stone-200 bg-stone-900 p-4 font-mono text-xs leading-relaxed text-stone-100">
          {markdownOutput}
        </pre>
      </section>
    </div>
  );
};
