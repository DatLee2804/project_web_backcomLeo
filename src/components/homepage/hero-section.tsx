"use client";

import * as React from "react";
import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  Building2,
  Coins,
  Film,
  Layers,
  Pause,
  Play,
  Sparkles,
  Users,
  Volume2,
  VolumeX,
} from "lucide-react";
import { defaultSitePagesContent } from "@/data/site-pages";
import { getOrderedBrokers } from "@/data/brokers";
import type { Broker, HomePageCmsContent } from "@/types";
import { BrokerLogo } from "@/components/shared/broker-logo";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const STAT_ICONS = [Building2, Coins, Layers, Users];

function FacebookIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
      className={className}
    >
      <path d="M13.5 21v-7.6h2.55l.38-2.96H13.5V8.55c0-.86.24-1.44 1.47-1.44h1.57V4.46c-.27-.04-1.2-.12-2.28-.12-2.26 0-3.8 1.38-3.8 3.91v2.19H7.9v2.96h2.56V21h3.04Z" />
    </svg>
  );
}

function TikTokIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
      className={className}
    >
      <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-2.88 2.5 2.89 2.89 0 0 1-2.89-2.89 2.89 2.89 0 0 1 2.89-2.89c.28 0 .54.04.79.1V9.01a6.27 6.27 0 0 0-.79-.05 6.34 6.34 0 0 0-6.34 6.34 6.34 6.34 0 0 0 6.34 6.34 6.34 6.34 0 0 0 6.34-6.34V8.75a8.18 8.18 0 0 0 4.78 1.52V6.84a4.85 4.85 0 0 1-1.02-.15Z" />
    </svg>
  );
}

function ZaloIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 32 32"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <path
        d="M16 4C9.373 4 4 8.701 4 14.5c0 3.09 1.527 5.868 3.956 7.785-.16 1.564-.74 3.093-1.45 4.022-.18.236.026.57.316.512 1.884-.376 4.063-1.158 5.453-2.063A13.4 13.4 0 0 0 16 25c6.627 0 12-4.701 12-10.5S22.627 4 16 4Z"
        fill="currentColor"
        fillOpacity="0.18"
      />
      <text
        x="16"
        y="19.5"
        textAnchor="middle"
        fill="currentColor"
        fontSize="10.5"
        fontWeight="900"
        fontFamily="system-ui, -apple-system, sans-serif"
        letterSpacing="-0.4"
      >
        Zalo
      </text>
    </svg>
  );
}

const LEO_SOCIALS = [
  {
    id: "facebook",
    name: "Facebook",
    handle: "Mr Leo Official",
    href: "https://www.facebook.com/share/1CSTh9QnuT/?mibextid=wwXIfr",
    Icon: FacebookIcon,
    badgeClass:
      "bg-gradient-to-br from-[#2E89FF] to-[#1459D9] text-white shadow-[0_0_20px_rgba(24,119,242,0.55)]",
    cardGlow:
      "border-[#1877F2]/35 hover:border-[#3B9BFF]/80 hover:shadow-[0_14px_34px_-10px_rgba(24,119,242,0.55)]",
    dotClass: "bg-[#4FA3FF]",
    floatDelay: "0s",
    shimmerDelay: "0s",
  },
  {
    id: "tiktok",
    name: "TikTok",
    handle: "@backcommrleo",
    href: "https://www.tiktok.com/@backcommrleo",
    Icon: TikTokIcon,
    badgeClass:
      "bg-gradient-to-br from-[#161B26] to-[#07090F] text-white ring-1 ring-[#25F4EE]/55 shadow-[0_0_20px_rgba(254,44,85,0.42)] [&>svg]:drop-shadow-[-1.5px_-1px_0_#25F4EE] [&>svg]:[filter:drop-shadow(-1.5px_-1px_0_#25F4EE)_drop-shadow(1.5px_1px_0_#FE2C55)]",
    cardGlow:
      "border-[#FE2C55]/35 hover:border-[#25F4EE]/75 hover:shadow-[0_14px_34px_-10px_rgba(254,44,85,0.45)]",
    dotClass: "bg-[#FE2C55]",
    floatDelay: "0.65s",
    shimmerDelay: "1.4s",
  },
  {
    id: "zalo",
    name: "Zalo",
    handle: "0938.323.830",
    href: "https://zalo.me/0938323830",
    Icon: ZaloIcon,
    badgeClass:
      "bg-gradient-to-br from-[#00A8FF] to-[#0068FF] text-white shadow-[0_0_20px_rgba(0,136,255,0.55)]",
    cardGlow:
      "border-[#00A8FF]/40 hover:border-[#5CE6FF]/85 hover:shadow-[0_14px_34px_-10px_rgba(0,168,255,0.55)]",
    dotClass: "bg-[#5CE6FF]",
    floatDelay: "1.3s",
    shimmerDelay: "2.8s",
  },
] as const;

interface HeroSectionProps {
  heroContent?: HomePageCmsContent["hero"];
  promoVideo?: HomePageCmsContent["promoVideo"];
  brokersList?: Broker[];
}

export function HeroSection({
  heroContent,
  promoVideo,
  brokersList,
}: HeroSectionProps) {
  const hero = heroContent ?? defaultSitePagesContent.home.hero;
  const reel = promoVideo ?? defaultSitePagesContent.home.promoVideo;
  const capsuleBrokers = (brokersList ?? getOrderedBrokers()).slice(0, 5);

  const videoRef = React.useRef<HTMLVideoElement>(null);
  const [isPlaying, setIsPlaying] = React.useState(true);
  const [isMuted, setIsMuted] = React.useState(true);

  const togglePlay = () => {
    if (!videoRef.current) return;
    if (videoRef.current.paused) {
      void videoRef.current.play();
      setIsPlaying(true);
    } else {
      videoRef.current.pause();
      setIsPlaying(false);
    }
  };

  const toggleMute = () => {
    if (!videoRef.current) return;
    videoRef.current.muted = !videoRef.current.muted;
    setIsMuted(videoRef.current.muted);
  };

  const statsToRender =
    hero.stats && hero.stats.length > 0
      ? hero.stats
      : defaultSitePagesContent.home.hero.stats;

  return (
    <section className="relative overflow-hidden border-b border-line bg-background pt-6 pb-12 sm:pt-10 sm:pb-16 lg:pt-12 lg:pb-18">
      {/* Cyber Tech Dot Matrix & Ocean Radial Glows */}
      <div className="pointer-events-none absolute inset-0 bg-trading-grid opacity-90" />
      <div className="pointer-events-none absolute inset-x-0 -top-24 h-[580px] bg-hero-glow" />
      <div className="pointer-events-none absolute -left-32 top-28 h-96 w-96 rounded-full bg-gold/[0.08] blur-[110px]" />
      <div className="pointer-events-none absolute -right-24 bottom-0 h-96 w-96 rounded-full bg-[#0066FF]/[0.12] blur-[120px]" />

      <div className="container relative z-10">
        <div className="grid items-center gap-10 lg:grid-cols-12 lg:gap-8">
          {/* Left Column: High-Tech Copy & Actions */}
          <div className="lg:col-span-7">
            {/* Capsule Trust Pill */}
            <div className="inline-flex flex-wrap items-center gap-3 rounded-full border border-line-strong bg-[#071426]/90 px-3.5 py-1.5 shadow-card backdrop-blur-md">
              <div className="flex items-center gap-1">
                {capsuleBrokers.map((broker) => (
                  <BrokerLogo
                    key={broker.slug}
                    broker={broker}
                    size="pill"
                    className="h-5 w-9 rounded border-white/20"
                  />
                ))}
              </div>
              <span className="text-xs font-semibold text-gold-light">
                {hero.eyebrow}
              </span>
            </div>

            <h1 className="mt-6 font-heading text-4xl font-extrabold leading-[1.06] tracking-tight text-ink-primary sm:text-5xl lg:text-[62px]">
              <span className="block">{hero.titleLine1}</span>
              <span className="mt-1.5 block text-gold-gradient">
                {hero.titleLine2}
              </span>
            </h1>

            <p className="mt-6 max-w-xl text-base leading-relaxed text-ink-secondary sm:text-lg">
              {hero.description}
            </p>

            {/* Pill CTAs */}
            <div className="mt-8 flex flex-col gap-3.5 sm:flex-row sm:items-center">
              <Link
                href={hero.primaryCtaHref || "/brokers"}
                className={cn(
                  buttonVariants({ variant: "primary", size: "lg" }),
                  "w-full rounded-xl sm:w-auto"
                )}
              >
                {hero.primaryCtaLabel}
                <ArrowRight className="h-4 w-4" />
              </Link>
              <a
                href={hero.secondaryCtaHref || "#backcom-calculator"}
                className={cn(
                  buttonVariants({ variant: "secondary", size: "lg" }),
                  "w-full rounded-xl sm:w-auto"
                )}
              >
                {hero.secondaryCtaLabel}
              </a>
            </div>

            {/* Clean Tech Metrics Strip */}
            <div className="mt-10 grid grid-cols-2 gap-4 border-t border-line pt-7 sm:grid-cols-4">
              {statsToRender.map((stat, index) => {
                const Icon = STAT_ICONS[index % STAT_ICONS.length];
                return (
                  <div key={`${stat.label}-${index}`}>
                    <div className="flex items-center gap-1.5 font-heading text-xl font-extrabold text-ink-primary sm:text-2xl">
                      <Icon className="h-4 w-4 text-gold" />
                      <span>{stat.value}</span>
                    </div>
                    <div className="mt-1 text-[10px] font-semibold uppercase tracking-[0.12em] text-ink-muted">
                      {stat.label}
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Official Social Channels — Floating Animated Cards */}
            <div className="mt-7">
              <div className="mb-3 flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.16em] text-ink-muted">
                <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-gold-light shadow-[0_0_8px_#5CE6FF]" />
                Kết nối trực tiếp với Mr Leo
              </div>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                {LEO_SOCIALS.map((social) => {
                  const SocialIcon = social.Icon;
                  return (
                    <a
                      key={social.id}
                      href={social.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      style={{ animationDelay: social.floatDelay }}
                      className={cn(
                        "animate-social-float group relative flex items-center gap-3 overflow-hidden rounded-2xl border bg-gradient-to-br from-[#0A1A30]/92 via-[#071324]/95 to-[#050C18]/98 px-3.5 py-3 shadow-[0_12px_28px_-12px_rgba(0,0,0,0.85),inset_0_1px_0_rgba(255,255,255,0.08)] backdrop-blur-md transition-all duration-300 hover:-translate-y-1.5 hover:scale-[1.03]",
                        social.cardGlow
                      )}
                    >
                      {/* Animated light shimmer sweep */}
                      <span
                        aria-hidden="true"
                        style={{ animationDelay: social.shimmerDelay }}
                        className="animate-social-shimmer pointer-events-none absolute inset-y-0 left-0 w-1/3 bg-gradient-to-r from-transparent via-white/15 to-transparent"
                      />

                      {/* Brand Icon Badge */}
                      <span
                        className={cn(
                          "relative flex h-10 w-10 shrink-0 items-center justify-center rounded-xl transition-transform duration-300 group-hover:rotate-3 group-hover:scale-110",
                          social.badgeClass
                        )}
                      >
                        <SocialIcon className="h-5 w-5" />
                        <span
                          className={cn(
                            "absolute -right-0.5 -top-0.5 h-2.5 w-2.5 rounded-full ring-2 ring-[#071324]",
                            social.dotClass
                          )}
                        />
                      </span>

                      {/* Label & Handle */}
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-1">
                          <span className="font-heading text-sm font-bold text-ink-primary">
                            {social.name}
                          </span>
                          <ArrowUpRight className="h-3.5 w-3.5 shrink-0 text-ink-muted transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-gold-light" />
                        </div>
                        <div className="truncate text-[11px] font-medium text-ink-secondary">
                          {social.handle}
                        </div>
                      </div>
                    </a>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Right Column: Vertical 9:16 Ad / Promo Video Showcase */}
          <div className="lg:col-span-5">
            <div className="relative mx-auto flex max-w-[330px] justify-center sm:max-w-[355px]">
              {/* Ambient electric cyan halo behind vertical video */}
              <div className="pointer-events-none absolute -inset-3 rounded-[34px] bg-gradient-to-b from-gold/25 via-[#0077FF]/15 to-transparent blur-2xl" />

              {/* Floating Tech Tag Left-Middle */}
              {(hero.floatingTagTitle || hero.floatingTagSub) && (
                <div className="pointer-events-none absolute -left-8 top-24 z-20 hidden items-center gap-2 rounded-xl border border-gold/45 bg-[#061325]/95 px-3 py-2 shadow-gold backdrop-blur-md sm:flex">
                  <Sparkles className="h-3.5 w-3.5 text-gold-light" />
                  <div className="text-[11px] leading-tight">
                    <div className="font-heading font-bold text-ink-primary">
                      {hero.floatingTagTitle}
                    </div>
                    <div className="text-[10px] text-gold-light">
                      {hero.floatingTagSub}
                    </div>
                  </div>
                </div>
              )}

              {/* 9:16 Vertical Frame */}
              <div className="tech-glass-panel relative z-10 w-full overflow-hidden rounded-[28px] border border-gold/45 p-2.5 shadow-[0_24px_60px_rgba(0,0,0,0.9),0_0_32px_rgba(0,194,255,0.22)]">
                <div className="relative aspect-[9/16] w-full overflow-hidden rounded-[20px] border border-line-strong bg-[#040B16]">
                  {reel.videoSrc ? (
                    <>
                      <video
                        ref={videoRef}
                        src={reel.videoSrc}
                        poster={reel.posterSrc ?? undefined}
                        autoPlay
                        loop
                        muted
                        playsInline
                        className="h-full w-full object-cover"
                      />

                      {/* Video Controls Overlay */}
                      <div className="absolute inset-x-3 top-3 flex items-center justify-between">
                        <span className="rounded-full border border-gold/40 bg-[#040B16]/80 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-gold-light backdrop-blur-md">
                          {reel.badge}
                        </span>
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={togglePlay}
                            aria-label={
                              isPlaying ? "Tạm dừng video" : "Phát video"
                            }
                            className="flex h-8 w-8 items-center justify-center rounded-full border border-line-strong bg-[#040B16]/80 text-ink-primary backdrop-blur-md hover:border-gold hover:text-gold-light"
                          >
                            {isPlaying ? (
                              <Pause className="h-3.5 w-3.5" />
                            ) : (
                              <Play className="h-3.5 w-3.5" />
                            )}
                          </button>
                          <button
                            type="button"
                            onClick={toggleMute}
                            aria-label={
                              isMuted ? "Bật âm thanh" : "Tắt âm thanh"
                            }
                            className="flex h-8 w-8 items-center justify-center rounded-full border border-line-strong bg-[#040B16]/80 text-ink-primary backdrop-blur-md hover:border-gold hover:text-gold-light"
                          >
                            {isMuted ? (
                              <VolumeX className="h-3.5 w-3.5" />
                            ) : (
                              <Volume2 className="h-3.5 w-3.5" />
                            )}
                          </button>
                        </div>
                      </div>

                      {/* Bottom Reel Caption & CTA over Video */}
                      <div className="absolute inset-x-3 bottom-3 z-10 space-y-2.5 rounded-2xl border border-line-strong bg-[#071528]/88 p-3.5 backdrop-blur-md">
                        <div>
                          <div className="font-heading text-sm font-bold text-ink-primary">
                            {reel.title}
                          </div>
                          {reel.subtitle && (
                            <div className="mt-0.5 text-[11px] text-ink-secondary">
                              {reel.subtitle}
                            </div>
                          )}
                        </div>
                        <Link
                          href={reel.ctaHref || "/contact"}
                          className={cn(
                            buttonVariants({ variant: "primary", size: "sm" }),
                            "w-full rounded-xl"
                          )}
                        >
                          {reel.ctaLabel}
                          <ArrowRight className="h-3.5 w-3.5" />
                        </Link>
                      </div>
                    </>
                  ) : reel.posterSrc ? (
                    /* Custom 9:16 Image Banner Showcase when Poster is uploaded without Video */
                    <div className="relative flex h-full w-full flex-col justify-between p-4">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={reel.posterSrc}
                        alt={reel.title}
                        className="absolute inset-0 h-full w-full object-cover"
                      />
                      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-56 bg-gradient-to-t from-[#03070E] via-[#040B16]/85 to-transparent" />

                      <div className="relative z-10 flex items-center justify-between">
                        <span className="inline-flex items-center gap-1.5 rounded-full border border-gold/40 bg-[#07172C]/90 px-3 py-1 text-[10px] font-extrabold uppercase tracking-wider text-gold-light backdrop-blur-md">
                          <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-gold-light" />
                          {reel.badge}
                        </span>
                      </div>

                      <div className="relative z-10 space-y-3 rounded-2xl border border-line-strong bg-[#071528]/90 p-3.5 backdrop-blur-md">
                        <div>
                          <div className="font-heading text-sm font-bold text-ink-primary">
                            {reel.title}
                          </div>
                          {reel.subtitle && (
                            <div className="mt-0.5 text-[11px] text-ink-secondary">
                              {reel.subtitle}
                            </div>
                          )}
                        </div>
                        <Link
                          href={reel.ctaHref || "/contact"}
                          className={cn(
                            buttonVariants({ variant: "primary", size: "sm" }),
                            "w-full rounded-xl"
                          )}
                        >
                          {reel.ctaLabel}
                          <ArrowRight className="h-3.5 w-3.5" />
                        </Link>
                      </div>
                    </div>
                  ) : (
                    /* High-Tech Vertical Video Placeholder Ready for Admin Upload */
                    <div className="relative flex h-full w-full flex-col justify-between p-5">
                      <div className="pointer-events-none absolute inset-0 bg-trading-grid opacity-75" />
                      <div className="pointer-events-none absolute inset-x-0 top-0 h-48 bg-gradient-to-b from-gold/20 via-[#0077FF]/10 to-transparent" />
                      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-56 bg-gradient-to-t from-[#03070E] via-[#040B16]/90 to-transparent" />

                      {/* Top Bar */}
                      <div className="relative z-10 flex items-center justify-between">
                        <span className="inline-flex items-center gap-1.5 rounded-full border border-gold/40 bg-[#07172C]/90 px-3 py-1 text-[10px] font-extrabold uppercase tracking-wider text-gold-light">
                          <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-gold-light" />
                          {reel.badge}
                        </span>
                        <span className="rounded-lg border border-line bg-[#07172C]/80 px-2 py-1 font-mono text-[10px] text-ink-secondary">
                          1080×1920
                        </span>
                      </div>

                      {/* Center Glowing Play Emblem */}
                      <div className="relative z-10 my-auto flex flex-col items-center text-center">
                        <div className="relative flex h-20 w-20 items-center justify-center">
                          <span className="absolute inset-0 animate-ping rounded-full bg-gold/20" />
                          <span className="absolute -inset-2 rounded-full border border-gold/30" />
                          <div className="flex h-16 w-16 items-center justify-center rounded-full bg-gold-gradient text-[#020813] shadow-ocean-glow">
                            <Play className="ml-1 h-7 w-7 fill-current" />
                          </div>
                        </div>

                        <div className="mt-5 inline-flex items-center gap-1.5 rounded-full border border-line-strong bg-[#08192F]/90 px-3 py-1 text-[11px] font-semibold text-gold-light">
                          <Film className="h-3.5 w-3.5" />
                          Khung Video Quảng Cáo Dọc
                        </div>

                        <p className="mt-2.5 max-w-[230px] text-xs leading-relaxed text-ink-secondary">
                          Tải video <code>.mp4</code> hoặc ảnh dọc 9:16 trực
                          tiếp trong mục{" "}
                          <strong className="text-gold-light">
                            Admin → Nội dung &amp; Video
                          </strong>
                          .
                        </p>
                      </div>

                      {/* Bottom Reel Caption & CTA */}
                      <div className="relative z-10 space-y-3 rounded-2xl border border-line-strong bg-[#071528]/90 p-3.5 backdrop-blur-md">
                        <div>
                          <div className="font-heading text-sm font-bold text-ink-primary">
                            {reel.title}
                          </div>
                          {reel.subtitle && (
                            <div className="mt-0.5 text-[11px] text-ink-secondary">
                              {reel.subtitle}
                            </div>
                          )}
                        </div>
                        <Link
                          href={reel.ctaHref || "/contact"}
                          className={cn(
                            buttonVariants({ variant: "primary", size: "sm" }),
                            "w-full rounded-xl"
                          )}
                        >
                          {reel.ctaLabel}
                          <ArrowRight className="h-3.5 w-3.5" />
                        </Link>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
