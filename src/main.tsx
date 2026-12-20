import { useEffect, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { type Assessment, blank, demo } from './engine'
import { translate } from './catalog'
import { Language, Dialog } from './ui'
import { Home } from './home'
import { Dashboard } from './dashboard'
import { Wizard } from './wizard'

type Screen = 'home' | 'demo' | 'saudi' | 'draft'
function currentScreen(hasDraft: boolean): Screen {
  if (location.hash === '#saudi') return 'saudi'
  if (location.hash === '#demo') return 'demo'
  if (location.hash === '#assessment' && hasDraft) return 'draft'
  return 'home'
}
function initialArabic() {
  const lang = new URLSearchParams(location.search).get('lang')
  if (lang === 'ar' || lang === 'en') return lang === 'ar'
  if (location.hash === '#saudi') return true
  if (location.hash === '#demo') return false
  return read('ar', false)
}
function read<T>(key: string, initial: T): T {
  try {
    return JSON.parse(localStorage.getItem('mizan1.' + key) ?? 'null') ?? initial
  } catch {
    return initial
  }
}
function App() {
  const [ar, language] = useState(initialArabic),
    t = translate(ar)
  const [draft, setDraft] = useState<Assessment | null>(() => read('draft', null))
  const [sample, setSample] = useState<Assessment>(() => read('demo', demo()))
  const [saudi, setSaudi] = useState<Assessment>(() => read('saudi', demo(true)))
  const [screen, setScreen] = useState<Screen>(() => currentScreen(!!draft))
  const [initial, setInitial] = useState<[number, number?]>([0])
  const [confirm, setConfirm] = useState(false),
    [failed, setFailed] = useState(false)
  const a = screen === 'demo' ? sample : screen === 'saudi' ? saudi : draft
  function persist(key: string, data: unknown) {
    try {
      if (data === null) localStorage.removeItem('mizan1.' + key)
      else localStorage.setItem('mizan1.' + key, JSON.stringify(data))
      setFailed(false)
    } catch {
      setFailed(true)
    }
  }
  function update(data: Assessment) {
    if (data.saudi) setSaudi(data)
    else if (data.demo) setSample(data)
    else setDraft(data)
    persist(data.saudi ? 'saudi' : data.demo ? 'demo' : 'draft', data)
  }
  function show(next: Screen, page = 0, d?: number) {
    setInitial([page, d])
    setScreen(next)
    setConfirm(false)
    const hash = next === 'home' ? '' : next === 'draft' ? '#assessment' : '#' + next
    if (location.hash !== hash) history.pushState(null, '', location.href.split('#')[0] + hash)
    window.scrollTo(0, 0)
  }
  function home() {
    show('home')
  }
  function fresh() {
    update(blank())
    show('draft')
  }
  useEffect(() => {
    document.documentElement.lang = ar ? 'ar' : 'en'
    document.documentElement.dir = ar ? 'rtl' : 'ltr'
  }, [ar])
  useEffect(() => {
    if (screen === 'home' || !a?.finished)
      document.title = screen === 'home' ? 'Mizan AI | ميزان' : t('Assessment · Mizan AI|التقييم · ميزان')
    window.scrollTo(0, 0)
  }, [screen, a?.finished])
  useEffect(() => {
    const back = () => {
      setInitial([0])
      language(initialArabic())
      setScreen(currentScreen(!!draft))
      setConfirm(false)
    }
    window.addEventListener('popstate', back)
    return () => window.removeEventListener('popstate', back)
  }, [!!draft])
  return (
    <Language.Provider
      value={{
        ar,
        t,
        toggle: () => {
          language(!ar)
          persist('ar', !ar)
          const url = new URL(location.href)
          if (url.protocol.startsWith('http')) {
            url.searchParams.set('lang', !ar ? 'ar' : 'en')
            history.replaceState(null, '', url)
          }
        },
      }}
    >
      {failed && (
        <div className="notice warning" role="alert">
          {t(
            'Browser storage is unavailable. Changes are temporary. Enable local storage or remove large files.|التخزين غير متاح. التغييرات مؤقتة. فعّل التخزين المحلي أو احذف الملفات الكبيرة.',
          )}
        </div>
      )}
      {screen === 'home' || !a ? (
        <Home
          start={() => (draft ? setConfirm(true) : fresh())}
          hasDraft={!!draft}
          resume={() => show('draft')}
          explore={(i, d) => show(ar ? 'saudi' : 'demo', i, d)}
        />
      ) : a.finished ? (
        <Dashboard
          key={screen}
          a={a}
          update={update}
          initial={initial}
          home={home}
          reset={() => {
            if (a.demo) update(demo(a.saudi))
            else {
              setDraft(null)
              persist('draft', null)
              home()
            }
          }}
          edit={() => update({ ...a, step: 0, index: 0, finished: false })}
        />
      ) : (
        <Wizard
          a={a}
          home={home}
          update={update}
          finish={() => {
            setInitial([0])
            update({ ...a, finished: true })
          }}
        />
      )}
      {confirm && (
        <Dialog title={t('Start a new assessment?|بدء تقييم جديد؟')} close={() => setConfirm(false)}>
          <p>
            {t(
              'Starting over replaces your saved company and all its answers on this browser. You can resume it instead.|البدء من جديد يستبدل المؤسسة المحفوظة وكل إجاباتها في هذا المتصفح. يمكنك متابعة التقييم الحالي.',
            )}
          </p>
          <div className="between">
            <button className="btn" onClick={() => show('draft')}>
              {t('Resume|متابعة')}
            </button>
            <button className="btn danger" onClick={fresh}>
              {t('Replace assessment|استبدال التقييم')}
            </button>
          </div>
        </Dialog>
      )}
    </Language.Provider>
  )
}
document.addEventListener('keydown', () => (document.documentElement.dataset.keyboard = 'true'))
document.addEventListener('pointerdown', () => delete document.documentElement.dataset.keyboard)
createRoot(document.getElementById('root')!).render(<App />)
