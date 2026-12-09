import { forwardRef, useLayoutEffect, useRef, useImperativeHandle, type ReactNode } from 'react';
import './notification.css';

/** Figma notification 370:20694. Icons are optional and follow the message. */
export const Notification = forwardRef<HTMLDivElement, {children: ReactNode; className?: string}>(function Notification({children, className = ''}, ref) {
  const element = useRef<HTMLDivElement>(null);
  useImperativeHandle(ref, () => element.current!, []);
  useLayoutEffect(() => {
    const notice = element.current;
    const shell = notice?.closest<HTMLElement>('.app-shell');
    if (!notice || !shell) return;
    const selector = '.bottom-nav, .sticky-action, .sheet, .trial-booking > footer';
    const place = () => {
      const frame = shell.getBoundingClientRect();
      const scale = frame.height / shell.offsetHeight;
      const surfaces = Array.from(shell.querySelectorAll<HTMLElement>(selector));
      const tops = surfaces.filter(surface => {
        const rect = surface.getBoundingClientRect();
        const style = getComputedStyle(surface);
        return !surface.closest('[inert], [hidden]') && style.visibility !== 'hidden'
          && style.display !== 'none' && rect.height > 0 && rect.top < frame.bottom && rect.bottom > frame.top;
      }).map(surface => surface.getBoundingClientRect().top);
      const edge = Math.min(frame.bottom, ...tops);
      notice.style.bottom = `${(frame.bottom - edge) / scale + 48}px`;
    };
    const resize = new ResizeObserver(place);
    resize.observe(shell);
    const observeSurfaces = () => {
      shell.querySelectorAll<HTMLElement>(selector).forEach(surface => resize.observe(surface));
      place();
    };
    const changes = new MutationObserver(observeSurfaces);
    changes.observe(shell, {subtree:true, childList:true, attributes:true, attributeFilter:['class','hidden','inert']});
    shell.addEventListener('animationend', place);
    shell.addEventListener('transitionend', place);
    observeSurfaces();
    return () => {
      resize.disconnect(); changes.disconnect();
      shell.removeEventListener('animationend', place);
      shell.removeEventListener('transitionend', place);
    };
  }, []);
  return <div ref={element} className={`notification ${className}`} role="status" aria-live="polite">{children}</div>;
});
export function RefreshNotice({loading = false, onRefresh}: {loading?: boolean; onRefresh: () => void}) {
  return <button className="notification-action" onClick={onRefresh} aria-disabled={loading}>
    <span>Поиск устарел — {loading ? 'обновляем…' : 'обновить'}</span>
    <img src={import.meta.env.BASE_URL + 'assets/notification-refresh.svg'} width="16" height="16" alt="" />
  </button>;
}
const examples = [
  ['Отмена отеля', 'Отель отменён'],
  ['Документ ещё не добавлен', 'Этот документ пока не добавлен'],
  ['Поделиться: браузер без общего доступа', 'Скачайте образец и прикрепите его'],
  ['Ошибка общего доступа', 'Не удалось открыть общий доступ'],
  ['Подписание документов', 'Сервис подписания пока не подключён'],
];
export function NotificationPreview() {
  return <main className="notification-preview"><h1>Уведомления</h1><p>Локальная проверка · образец Figma 370:20694</p>
    <section><h2>Устаревший поиск · рекомендации и ручной выбор</h2><Notification><RefreshNotice onRefresh={() => {}} /></Notification></section>
    {examples.map(([title, message]) => <section key={message}><h2>{title}</h2><Notification><span>{message}</span></Notification></section>)}
    <a href="/?qa=1">Вернуться к сценарию</a>
  </main>;
}
