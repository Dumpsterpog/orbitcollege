import { useMemo } from "react";
import { ArrowLeft, CalendarPlus, Clock, IdentificationCard, MapPin, QrCode, ShareNetwork, Ticket, UsersThree } from "@phosphor-icons/react";
import { cx } from "../ui/Primitives.jsx";
import { Screen } from "../ui/Layout.jsx";
import { EventArt } from "../orbit/EventArt.jsx";
import { GoingStack, SaveButton, TallEventCard } from "../orbit/EventCards.jsx";
import { ClubMark } from "../orbit/ClubCard.jsx";
import { ScrollRow } from "../orbit/ScrollRow.jsx";
import { useImageSrc } from "../ui/Img.jsx";
import { cleanDesc, fillRatio, isPast, longDate, priceText, sortByStart, spotsLeft, timeText } from "../orbit/format.js";

function icsFor(e) {
  const stamp = (d) => d.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
  const start = e.startsAt;
  const end = new Date(start.getTime() + 3 * 3600e3);
  return [
    "BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Orbit//MUJ//EN", "BEGIN:VEVENT",
    `UID:${e.id}@orbit`, `DTSTAMP:${stamp(new Date())}`, `DTSTART:${stamp(start)}`, `DTEND:${stamp(end)}`,
    `SUMMARY:${e.title}`, e.where ? `LOCATION:${e.where}, Manipal University Jaipur` : "",
    `DESCRIPTION:${cleanDesc(e).replace(/\n/g, " ")}`, "END:VEVENT", "END:VCALENDAR",
  ].filter(Boolean).join("\r\n");
}

function addToCalendar(e) {
  if (!e.startsAt) return;
  const url = URL.createObjectURL(new Blob([icsFor(e)], { type: "text/calendar" }));
  const a = document.createElement("a");
  a.href = url;
  a.download = `${e.title.replace(/[^a-z0-9]+/gi, "-").toLowerCase()}.ics`;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function InfoRow({ Icon, title, body, action }) {
  return (
    <div className="flex items-center gap-4 py-3.5">
      <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-bg-sunken text-ink">
        <Icon size={22} weight="bold" />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block text-[15px] font-semibold text-ink">{title}</span>
        {body && <span className="block text-[13px] text-ink-2">{body}</span>}
      </span>
      {action}
    </div>
  );
}

export function EventDetail({ event, events = [], clubs = [], registered, onBack, onRegister, onOpen, onOpenClub, onToast }) {
  const host = clubs.find((c) => c.id === event.hostId) || null;
  const price = priceText(event);
  const left = spotsLeft(event);
  const ratio = fillRatio(event);
  const blur = useImageSrc(event.imageUrl || null);

  const more = useMemo(() => {
    const up = sortByStart(events).filter((e) => e.id !== event.id && !isPast(e));
    const sameHost = up.filter((e) => e.hostId && e.hostId === event.hostId);
    const similar = up.filter((e) => e.category === event.category && !sameHost.includes(e));
    return [...sameHost, ...similar, ...up.filter((e) => !sameHost.includes(e) && !similar.includes(e))].slice(0, 10);
  }, [events, event]);

  const share = async () => {
    const url = `${window.location.origin}/e/${event.id}`;
    try {
      if (navigator.share) await navigator.share({ title: event.title, url });
      else { await navigator.clipboard.writeText(url); onToast?.("Link copied"); }
    } catch { /* closed the share sheet */ }
  };

  return (
    <Screen className="orbit-bleed">
      <section className="relative overflow-hidden">
        {blur && <img src={blur} alt="" aria-hidden="true" className="absolute inset-0 h-full w-full scale-125 object-cover opacity-40 blur-3xl dark:opacity-30" />}
        <div className="absolute inset-0 bg-gradient-to-b from-bg/40 via-bg/70 to-bg" />

        <div className="relative mx-auto max-w-[1240px] px-5 pb-12 pt-[96px] sm:px-8 lg:pl-[124px] lg:pr-10 lg:pt-8">
          <div className="flex items-center justify-between">
            <button type="button" onClick={onBack}
              className="inline-flex h-10 items-center gap-2 rounded-full bg-bg-raised/80 pl-3 pr-4 text-[13.5px] font-semibold text-ink shadow-[0_0_0_1px_rgb(var(--line))] backdrop-blur hover:bg-bg-raised">
              <ArrowLeft size={16} weight="bold" />Back
            </button>
            <div className="flex items-center gap-2">
              <button type="button" onClick={share} aria-label="Share"
                className="grid h-10 w-10 place-items-center rounded-full bg-bg-raised/80 text-ink shadow-[0_0_0_1px_rgb(var(--line))] backdrop-blur hover:bg-bg-raised">
                <ShareNetwork size={18} weight="bold" />
              </button>
              <SaveButton event={event} tone="plain" className="h-10 w-10 bg-bg-raised/80 shadow-[0_0_0_1px_rgb(var(--line))] backdrop-blur" />
            </div>
          </div>

          {event.demo && (
            <p className="mt-5 inline-flex rounded-full bg-accent-wash px-3 py-1.5 text-[12.5px] font-semibold text-accent">
              Sample event · registration opens on real events
            </p>
          )}

          <div className="mt-6 grid items-start gap-8 lg:grid-cols-[400px_minmax(0,1fr)] lg:gap-14">
            <div className="relative mx-auto aspect-[4/5] w-full max-w-[400px] overflow-hidden rounded-[30px] shadow-poster reveal">
              <EventArt event={event} size="lg" eager className="absolute inset-0" />
            </div>

            <div className="min-w-0 reveal" style={{ "--i": 1 }}>
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex h-7 items-center rounded-full bg-solid px-3 text-[12px] font-bold text-solid-ink">{event.category}</span>
                {left != null && left > 0 && ratio >= 0.75 && (
                  <span className="inline-flex h-7 items-center rounded-full bg-accent px-3 text-[12px] font-bold text-white">Only {left} spots left</span>
                )}
              </div>
              <h1 className="mt-4 font-display text-[40px] font-bold leading-[0.95] tracking-[-0.04em] text-ink sm:text-[56px]">{event.title}</h1>

              {(host || event.host) && (
                <button type="button" onClick={() => host && onOpenClub?.(host)} className="mt-5 flex items-center gap-3 text-left">
                  {host ? <ClubMark club={host} size={40} /> : <span className="grid h-10 w-10 place-items-center rounded-2xl bg-bg-sunken"><UsersThree size={20} /></span>}
                  <span>
                    <span className="block text-[12px] font-semibold text-ink-3">Hosted by</span>
                    <span className="block text-[15px] font-bold text-ink">{host?.name || event.host}</span>
                  </span>
                </button>
              )}

              <div className="mt-6 divide-y divide-line border-y border-line">
                <InfoRow Icon={Clock} title={longDate(event.startsAt)} body={event.startsAt ? `${timeText(event.startsAt)} onwards` : event.when}
                  action={event.startsAt && (
                    <button type="button" onClick={() => addToCalendar(event)}
                      className="hidden h-9 items-center gap-1.5 rounded-full px-3 text-[12.5px] font-semibold text-ink-2 hover:bg-bg-sunken hover:text-ink sm:inline-flex">
                      <CalendarPlus size={16} weight="bold" />Add to calendar
                    </button>
                  )} />
                {event.where && <InfoRow Icon={MapPin} title={event.where} body="Manipal University Jaipur" />}
              </div>

              <div className="mt-6 rounded-[24px] bg-bg-raised p-5 shadow-[0_0_0_1px_rgb(var(--line))]">
                <div className="flex items-end justify-between gap-4">
                  <div>
                    <p className="text-[12.5px] font-semibold text-ink-2">{price === "Free" ? "Entry" : "Passes from"}</p>
                    <p className="font-display text-[34px] font-bold leading-none tracking-[-0.03em] text-ink">{price || "TBA"}</p>
                  </div>
                  <GoingStack event={event} />
                </div>
                {event.capacity > 0 && (
                  <div className="mt-4">
                    <div className="h-2 overflow-hidden rounded-full bg-bg-sunken">
                      <div className="h-full origin-left rounded-full bg-accent" style={{ width: `${Math.max(4, ratio * 100)}%`, animation: "progress 1.2s var(--ease-out) both" }} />
                    </div>
                    <p className="mt-2 text-[12.5px] text-ink-2 tabular">{(event.going || 0).toLocaleString()} of {event.capacity.toLocaleString()} spots taken</p>
                  </div>
                )}
                <button type="button" onClick={() => onRegister?.(event)}
                  className={cx("mt-5 inline-flex h-14 w-full items-center justify-center gap-2 rounded-full text-[15.5px] font-bold transition-[background-color,transform] active:scale-[0.98]",
                    registered ? "bg-bg-sunken text-ink" : "bg-solid text-solid-ink hover:bg-solid-press")}>
                  <Ticket size={20} weight="fill" />
                  {registered ? "You're going. Show my pass" : price === "Free" ? "Get a free pass" : "Get passes"}
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      <div className="mx-auto grid max-w-[1240px] gap-10 px-5 pb-6 sm:px-8 lg:grid-cols-[minmax(0,1fr)_360px] lg:pl-[124px] lg:pr-10">
        <section>
          <h2 className="font-display text-[26px] font-bold tracking-[-0.02em] text-ink">About this event</h2>
          <p className="mt-3 whitespace-pre-line text-[16px] leading-[1.7] text-ink-2">{cleanDesc(event) || "Details coming soon."}</p>
        </section>
        <aside>
          <h2 className="font-display text-[20px] font-bold tracking-[-0.02em] text-ink">Good to know</h2>
          <div className="mt-2 divide-y divide-line">
            <InfoRow Icon={QrCode} title="Your pass is a QR code" body="Show it at the door from Orbit. No printouts." />
            <InfoRow Icon={IdentificationCard} title="Bring your college ID" body="Entry is for MUJ students unless the host says otherwise." />
          </div>
        </aside>
      </div>

      {more.length > 0 && (
        <ScrollRow id="ev-more" title={host ? `More from ${host.name} and others` : "You might also like"} className="mt-10 pb-28 lg:pb-16"
          gutter="px-5 sm:px-8 lg:pl-[124px] lg:pr-10">
          {more.map((e, i) => <TallEventCard key={e.id} event={e} index={i} onOpen={onOpen} />)}
        </ScrollRow>
      )}
    </Screen>
  );
}
