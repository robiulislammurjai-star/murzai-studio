import React, { useState, useEffect } from 'react';
import { X, Smartphone, Download, CheckCircle2, ArrowRight, Share2, Globe, Sparkles } from 'lucide-react';
import { MurzaiStudioLogo } from './MurzaiStudioLogo';

interface MobileInstallModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const MobileInstallModal: React.FC<MobileInstallModalProps> = ({ isOpen, onClose }) => {
  const [deferredPrompt, setDeferredPrompt] = useState<any>(null);
  const [isInstalled, setIsInstalled] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);

  useEffect(() => {
    const handleBeforeInstallPrompt = (e: any) => {
      e.preventDefault();
      setDeferredPrompt(e);
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);

    if (window.matchMedia('(display-mode: standalone)').matches) {
      setIsInstalled(true);
    }

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    };
  }, []);

  if (!isOpen) return null;

  const handleInstallClick = async () => {
    if (deferredPrompt) {
      deferredPrompt.prompt();
      const { outcome } = await deferredPrompt.userChoice;
      if (outcome === 'accepted') {
        setIsInstalled(true);
      }
      setDeferredPrompt(null);
    } else {
      alert('মোবাইল Chrome ব্রাউজারের উপরে ডানে ৩-ডট (⋮) মেনু থেকে "Install app" অথবা "Add to Home screen" চাপুন।');
    }
  };

  const liveUrl = window.location.origin;

  const handleCopyLink = () => {
    navigator.clipboard.writeText(liveUrl);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2500);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-[#1e2026] text-neutral-100 rounded-2xl max-w-lg w-full p-5 sm:p-6 border border-white/15 shadow-2xl space-y-5 max-h-[90vh] overflow-y-auto custom-scrollbar">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-white/10 pb-4">
          <div className="flex items-center gap-3">
            <MurzaiStudioLogo size={36} />
            <div>
              <h3 className="text-base sm:text-lg font-bold text-white leading-tight">
                মোবাইলে ডাউনলোড ও ইন্সটল করুন
              </h3>
              <p className="text-xs text-neutral-400">Murzai Studio Android App Guide</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg hover:bg-white/10 text-neutral-400 hover:text-white transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Option 1: Direct 1-Click PWA Install */}
        <div className="p-4 rounded-xl bg-gradient-to-br from-[#387BFA]/20 to-cyan-500/10 border border-[#387BFA]/40 space-y-3">
          <div className="flex items-center gap-2 text-sm font-bold text-cyan-300">
            <Smartphone className="w-4 h-4 text-cyan-400" />
            <span>১. সবচেয়ে সহজ উপায় (মোবাইলে সরাসরি ইন্সটল)</span>
          </div>
          <p className="text-xs text-neutral-300 leading-relaxed">
            কোনো জটিলতা ছাড়াই আপনার মোবাইলের হোম স্ক্রিনে সরাসরি অ্যাপের মতো ইন্সটল করুন।
          </p>

          <button
            onClick={handleInstallClick}
            className="w-full py-2.5 px-4 rounded-xl bg-[#387BFA] hover:bg-blue-600 active:scale-98 text-white font-bold text-xs sm:text-sm flex items-center justify-center gap-2 shadow-lg shadow-[#387BFA]/30 transition-all"
          >
            <Download className="w-4 h-4" />
            <span>{isInstalled ? 'ইতিমধ্যে ইন্সটল করা আছে' : 'মোবাইলে সরাসরি ইন্সটল করুন'}</span>
          </button>

          <div className="bg-black/30 p-2.5 rounded-lg text-[11px] text-neutral-300 space-y-1">
            <p className="font-semibold text-white">ম্যানুয়াল ধাপসমূহ:</p>
            <p>১. মোবাইল <strong>Chrome</strong> ব্রাউজারে এই লিংকটি ওপেন করুন।</p>
            <p>২. উপরে ডানের <strong>৩টি ডট (⋮)</strong> মেনুতে চাপ দিন।</p>
            <p>৩. <strong>"Install app"</strong> অথবা <strong>"Add to Home screen"</strong> চাপুন।</p>
          </div>
        </div>

        {/* Option 2: APK Maker Online */}
        <div className="p-4 rounded-xl bg-white/5 border border-white/10 space-y-3">
          <div className="flex items-center gap-2 text-sm font-bold text-amber-400">
            <Sparkles className="w-4 h-4 text-amber-400" />
            <span>২. সরাসরি .APK ফাইল ডাউনলোড করার নিয়ম (PWABuilder)</span>
          </div>
          <p className="text-xs text-neutral-300 leading-relaxed">
            আপনি যদি একটি আসল <strong>.APK</strong> ফাইল ডাউনলোড করে ইন্সটল করতে চান:
          </p>

          <div className="space-y-1.5 text-xs text-neutral-300 bg-black/20 p-3 rounded-lg">
            <p>১. নিচের অ্যাপ লিংকটি কপি করুন:</p>
            <div className="flex items-center gap-2 mt-1 mb-2">
              <input
                type="text"
                readOnly
                value={liveUrl}
                className="w-full px-2.5 py-1.5 text-[11px] font-mono bg-black/40 border border-white/15 rounded text-cyan-300"
              />
              <button
                onClick={handleCopyLink}
                className="px-3 py-1.5 rounded bg-white/10 hover:bg-white/20 text-white text-xs font-medium whitespace-nowrap"
              >
                {copiedLink ? 'কপি হয়েছে!' : 'কপি করুন'}
              </button>
            </div>
            <p>২. <a href="https://www.pwabuilder.com" target="_blank" rel="noreferrer" className="text-cyan-400 underline font-semibold">PWABuilder.com</a> বা <strong>Web2Apk</strong> সাইটে যান।</p>
            <p>৩. লিংকটি পেস্ট করে <strong>"Package for Android"</strong> চাপুন।</p>
            <p>৪. সাথে সাথে আপনার মোবাইল বা কম্পিউটারে রেডি <strong>.APK</strong> ফাইল ডাউনলোড হয়ে যাবে!</p>
          </div>
        </div>

        {/* Close Button */}
        <button
          onClick={onClose}
          className="w-full py-2 bg-white/10 hover:bg-white/15 text-white text-xs font-semibold rounded-xl transition-colors"
        >
          ঠিক আছে, বুঝেছি
        </button>
      </div>
    </div>
  );
};
