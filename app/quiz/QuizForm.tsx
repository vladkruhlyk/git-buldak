'use client';

import Image from 'next/image';
import { useState } from 'react';
import { CONFIG } from '@/lib/config';
import { cn } from '@/lib/format';
import { normalizeUaPhone } from '@/lib/phone';
import { BATCH_OPTIONS, BUSINESS_OPTIONS, FLAVORS } from '@/lib/content';

const ENDPOINT = '/api/lead';

/**
 * Розсип пачок у правій колонці. Ширина у відсотках із межею в пікселях:
 * відсотки тримають композицію на вузькій мобільній картці, межа не дає
 * пачці рознести її на широкій.
 */
const PACKS = [
  { src: '/original.webp',  w: 700,  h: 505, pos: { left: '-8%',  top: '2%'  }, width: 'min(44%, 200px)', rotate: -17, duration: 6.5, delay: 0 },
  { src: '/spicy2x.webp',   w: 700,  h: 526, pos: { right: '-9%', top: '0%'  }, width: 'min(42%, 190px)', rotate: 15,  duration: 7.5, delay: 0.6 },
  { src: '/carbonara.webp', w: 1200, h: 939, pos: { left: '15%',  top: '30%' }, width: 'min(60%, 265px)', rotate: -6,  duration: 6,   delay: 0.3 },
  { src: '/cheese.webp',    w: 700,  h: 554, pos: { left: '-10%', top: '56%' }, width: 'min(40%, 180px)', rotate: 13,  duration: 8,   delay: 0.9 },
  { src: '/habanero.webp',  w: 700,  h: 545, pos: { right: '-8%', top: '54%' }, width: 'min(43%, 190px)', rotate: -12, duration: 7,   delay: 0.2 },
] as const;

type BizValue = (typeof BUSINESS_OPTIONS)[number]['value'];

export function QuizForm() {
  const [biz, setBiz] = useState<BizValue | ''>('');
  const [flavors, setFlavors] = useState<string[]>([]);
  const [batch, setBatch] = useState('');
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [request, setRequest] = useState('');
  const [company, setCompany] = useState(''); // honeypot
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const toggleFlavor = (f: string) =>
    setFlavors((prev) => (prev.includes(f) ? prev.filter((x) => x !== f) : [...prev, f]));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!biz) return setError('Оберіть тип бізнесу');
    if (!name.trim()) return setError('Вкажіть імʼя');

    const normalizedPhone = normalizeUaPhone(phone);
    if (!normalizedPhone) return setError('Схоже, у номері помилка. Приклад: +380 63 111 22 33');

    setSubmitting(true);
    try {
      const res = await fetch(ENDPOINT, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: name.trim(),
          phone: normalizedPhone,
          business: biz,
          flavors,
          batch,
          request: request.trim(),
          company,
          page_url: typeof window !== 'undefined' ? window.location.href : '',
        }),
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);

      // Конверсія цієї сторінки — надіслана заявка. Ті самі дві події, що й
      // на /form, щоб Meta бачила обидві версії як один потік лідів.
      window.fbq?.('track', 'Lead', { content_name: 'buldak', source: 'quiz' });
      window.fbq?.('track', 'Purchase', {
        content_name: 'buldak',
        source: 'quiz',
        ...(CONFIG.leadValueUah > 0 ? { value: CONFIG.leadValueUah, currency: 'UAH' } : {}),
      });
      setSubmitted(true);
    } catch (err) {
      console.error('Quiz submit failed', err);
      setError('Не вдалося надіслати 😕 Спробуйте ще раз або зателефонуйте.');
    } finally {
      setSubmitting(false);
    }
  };

  const field =
    'w-full h-14 px-4 rounded-2xl bg-bul-cream border-[2.5px] border-bul-ink/15 text-[16px] font-medium text-bul-ink placeholder:text-bul-ink/35 focus:outline-none focus:border-bul-red transition-colors';

  return (
    <div className="min-h-screen bg-bul-cream text-bul-ink overflow-x-clip">
      {/* Логотип навмисно не посилання: з квіза нікуди не йдемо, поки не
          залишена заявка. */}
      <header className="container-narrow flex items-center justify-between h-16 md:h-20">
        <span className="inline-flex items-center gap-1.5 shrink-0">
          {/* Логотип бренду червоно-білий, тому лишаємо темну плашку —
              на кремовому фоні біла частина зникла б. */}
          <span className="h-display -rotate-3 rounded-xl bg-bul-ink border-[2.5px] border-bul-ink px-3 py-1.5">
            <Image src="/logo.svg" alt="Buldak" width={259} height={109} priority unoptimized className="h-6 md:h-7 w-auto" />
          </span>
          <span className="text-[13px] md:text-sm font-extrabold uppercase tracking-wider text-bul-ink/55">
            опт
          </span>
        </span>

        <a
          href={CONFIG.phoneHref}
          className="text-sm md:text-[15px] font-bold text-bul-ink/70 hover:text-bul-red transition-colors"
        >
          {CONFIG.phone}
        </a>
      </header>

      <div className="container-narrow pb-16 md:pb-24">
        <div className="grid md:grid-cols-[1.05fr_1fr] gap-6 md:gap-10 items-stretch">
          <div className="order-2 md:order-1 rounded-[28px] bg-white border-[3px] border-bul-ink shadow-pop-lg p-6 md:p-9 animate-fade-up">
            {submitted ? <SuccessState /> : (
              <form onSubmit={handleSubmit} noValidate>
                <h1 className="h-display text-[28px] md:text-[36px] font-extrabold text-balance">
                  Порахуємо вашу партію Buldak 🔥
                </h1>
                <p className="mt-3 text-[15px] md:text-base font-medium text-bul-ink/65 text-pretty">
                  Чотири питання — і менеджер надішле прайс із цінами під ваш обʼєм.
                </p>

                <Step n={1} label="Який у вас бізнес?">
                  <div className="grid gap-2">
                    {BUSINESS_OPTIONS.map((o) => (
                      <label
                        key={o.value}
                        className={cn(
                          'group flex items-center gap-3 min-h-[52px] px-4 py-2 rounded-2xl border-[2.5px] cursor-pointer transition-colors',
                          biz === o.value
                            ? 'border-bul-ink bg-bul-yellow'
                            : 'border-bul-ink/15 bg-white hover:border-bul-ink/45'
                        )}
                      >
                        <input
                          type="radio" name="biz" value={o.value}
                          checked={biz === o.value}
                          onChange={() => setBiz(o.value)}
                          className="sr-only"
                        />
                        <span
                          className={cn(
                            'w-5 h-5 rounded-full border-[2.5px] grid place-items-center shrink-0 transition-colors',
                            biz === o.value ? 'border-bul-ink' : 'border-bul-ink/25 group-hover:border-bul-ink/50'
                          )}
                        >
                          <span
                            className={cn(
                              'w-2.5 h-2.5 rounded-full bg-bul-ink transition-opacity',
                              biz === o.value ? 'opacity-100' : 'opacity-0'
                            )}
                          />
                        </span>
                        <span aria-hidden>{o.emoji}</span>
                        <span className="text-[15px] font-bold">{o.label}</span>
                      </label>
                    ))}
                  </div>
                </Step>

                <Step n={2} label="Які смаки цікавлять?" hint="можна кілька">
                  <div className="flex flex-wrap gap-2">
                    {FLAVORS.map((f) => (
                      <Chip
                        key={f.name}
                        label={f.name}
                        emoji={f.emoji}
                        checked={flavors.includes(f.name)}
                        onChange={() => toggleFlavor(f.name)}
                      />
                    ))}
                  </div>
                </Step>

                <Step n={3} label="Який розмір партії?" hint="мінімалка — 5 ящиків">
                  <div className="flex flex-wrap gap-2">
                    {BATCH_OPTIONS.map((o) => (
                      <Chip
                        key={o.value}
                        label={o.label}
                        checked={batch === o.value}
                        onChange={() => setBatch(batch === o.value ? '' : o.value)}
                      />
                    ))}
                  </div>
                </Step>

                <Step n={4} label="Як з вами звʼязатися?">
                  <div className="grid gap-2.5">
                    <input
                      type="text" value={name} onChange={(e) => setName(e.target.value)}
                      placeholder="Імʼя" autoComplete="name" className={field}
                    />
                    <input
                      type="tel" value={phone} onChange={(e) => setPhone(e.target.value)}
                      placeholder="Номер телефону" autoComplete="tel" className={field}
                    />
                    <textarea
                      value={request} onChange={(e) => setRequest(e.target.value)}
                      rows={2} maxLength={800}
                      placeholder="Коментар — необовʼязково"
                      className={cn(field, 'h-auto py-3.5 resize-none')}
                    />
                  </div>
                </Step>

                {/* Пастка для ботів — прихована від людей і скрінрідерів */}
                <input
                  type="text" name="company" value={company} onChange={(e) => setCompany(e.target.value)}
                  tabIndex={-1} autoComplete="off" aria-hidden="true"
                  className="absolute -left-[9999px] w-px h-px opacity-0"
                />

                {error && (
                  <p className="mt-5 text-sm font-semibold text-bul-red" role="alert">
                    {error}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={submitting}
                  className="mt-6 w-full inline-flex items-center justify-center gap-2 h-14 rounded-2xl bg-bul-red hover:bg-bul-red2 disabled:opacity-60 disabled:cursor-not-allowed border-[3px] border-bul-ink shadow-pop hover:shadow-none hover:translate-x-[5px] hover:translate-y-[5px] text-white text-[18px] font-extrabold tracking-tight transition-all"
                >
                  {submitting ? 'Відправляємо…' : 'Отримати прайс 🔥'}
                </button>

                <p className="mt-3.5 text-[12px] font-medium text-bul-ink/50 text-center text-pretty">
                  Обовʼязкові лише тип бізнесу, імʼя та телефон. Передзвонимо в робочий час.
                </p>
              </form>
            )}
          </div>

          <aside className="order-1 md:order-2 md:sticky md:top-6 md:self-start flex flex-col overflow-hidden rounded-[28px] bg-bul-yellow border-[3px] border-bul-ink shadow-pop-lg animate-fade-in">
            {/* Пачки лежать у своїй зоні, текст — звичайним потоком під нею.
                Так підпис не з'їжджає під пачки на короткій мобільній картці. */}
            <div className="relative flex-1 min-h-[240px] md:min-h-[430px]">
              {PACKS.map((p) => (
                <FloatingPack key={p.src} {...p} />
              ))}
            </div>

            <div className="p-5 md:p-7">
              <p className="h-display text-xl md:text-2xl font-extrabold text-bul-ink text-balance">
                Усі смаки на складі в Києві 📦
              </p>
              <p className="mt-2 text-sm md:text-[15px] font-bold text-bul-ink/70 text-pretty">
                Відвантаження в день оплати, Нова Пошта 1–2 дні. Від 5 ящиків — без фур і передзамовлень.
              </p>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}

function FloatingPack({
  src, w, h, pos, width, rotate, duration, delay,
}: (typeof PACKS)[number]) {
  return (
    <div
      aria-hidden
      className="pointer-events-none absolute select-none animate-float motion-reduce:animate-none"
      style={{ ...pos, width, animationDuration: `${duration}s`, animationDelay: `${delay}s` }}
    >
      <Image
        src={src} alt="" width={w} height={h} sizes="(max-width: 768px) 45vw, 260px"
        className="w-full h-auto drop-shadow-[6px_10px_0_rgba(18,18,18,.18)]"
        style={{ transform: `rotate(${rotate}deg)` }}
      />
    </div>
  );
}

function Step({ n, label, hint, children }: {
  n: number; label: string; hint?: string; children: React.ReactNode;
}) {
  return (
    <div className="mt-7">
      <div className="flex items-baseline gap-2.5 mb-3">
        <span className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-bul-red border-[2px] border-bul-ink text-white text-[12px] font-extrabold leading-none shrink-0">
          {n}
        </span>
        <h2 className="text-[15px] md:text-base font-extrabold">
          {label}
          {hint && <span className="ml-2 text-[12px] font-bold text-bul-ink/45">— {hint}</span>}
        </h2>
      </div>
      {children}
    </div>
  );
}

function Chip({ label, emoji, checked, onChange }: {
  label: string; emoji?: string; checked: boolean; onChange: () => void;
}) {
  return (
    <label
      className={cn(
        'cursor-pointer select-none rounded-full px-3.5 h-10 inline-flex items-center gap-1.5 text-[14px] font-bold border-[2.5px] transition-colors',
        checked
          ? 'bg-bul-ink border-bul-ink text-white'
          : 'bg-white border-bul-ink/15 text-bul-ink/70 hover:border-bul-ink/50 hover:text-bul-ink'
      )}
    >
      <input type="checkbox" checked={checked} onChange={onChange} className="sr-only" />
      {emoji && <span aria-hidden>{emoji}</span>}
      {label}
    </label>
  );
}

function SuccessState() {
  return (
    <div className="py-6 text-center animate-fade-up">
      <div className="text-6xl leading-none" aria-hidden>🎉</div>
      <h2 className="mt-4 h-display text-3xl md:text-4xl font-extrabold">Прийняли!</h2>
      <p className="mt-3 text-[15px] font-medium text-bul-ink/70 max-w-md mx-auto text-pretty">
        Менеджер звʼяжеться з вами протягом поточного робочого дня або найближчим часом
        і надішле прайс із цінами під ваш обʼєм.
      </p>
      <p className="mt-5 text-[13px] font-medium text-bul-ink/60">
        Маєте термінове питання?{' '}
        <a href={CONFIG.phoneHref} className="font-extrabold text-bul-ink underline underline-offset-4">
          {CONFIG.phone}
        </a>
      </p>
    </div>
  );
}
