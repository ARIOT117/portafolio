import { useEffect, useRef, useState } from 'react'
import { CONTACT_EMAIL, GITHUB_URL, LINKEDIN_URL, WHATSAPP_NUMBER } from '../../content/contact'
import { useT } from '../../i18n/context'
import styles from './Contact.module.css'
import Signature from './Signature'

const WHATSAPP_TEXT = {
  es: 'Hola Diego, vi tu portafolio y me gustaría platicar contigo.',
  en: "Hi Diego, I saw your portfolio and I'd like to talk.",
}
const WHATSAPP_LABEL = { es: 'WhatsApp', en: 'WhatsApp' }

export default function Contact() {
  const { t, lang } = useT()
  const hasEmail = CONTACT_EMAIL !== ''
  const hasWhatsapp = WHATSAPP_NUMBER !== ''
  const [copied, setCopied] = useState(false)
  const timer = useRef<number>(undefined)

  useEffect(() => () => window.clearTimeout(timer.current), [])

  async function copy() {
    try {
      await navigator.clipboard.writeText(CONTACT_EMAIL)
    } catch {
      return
    }
    setCopied(true)
    window.clearTimeout(timer.current)
    timer.current = window.setTimeout(() => setCopied(false), 2400)
  }

  return (
    <section id="contacto" className={styles.root} aria-labelledby="contacto-titulo">
      <div className={styles.inner}>
        <h2 id="contacto-titulo" className={styles.title}>{t.contact.title}</h2>
        <p className={styles.lead}>{hasEmail ? t.contact.leadEmail : hasWhatsapp ? t.contact.leadWhatsapp : t.contact.leadLinkedin}</p>
        <div className={styles.actions}>
          {hasWhatsapp && (
            <a
              className={styles.primary}
              href={`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(WHATSAPP_TEXT[lang])}`}
              target="_blank"
              rel="noopener noreferrer"
            >
              {WHATSAPP_LABEL[lang]}
            </a>
          )}
          <a className={hasWhatsapp ? styles.secondary : styles.primary} href={LINKEDIN_URL} target="_blank" rel="noopener noreferrer">
            {t.contact.linkedin}
          </a>
          <a className={styles.secondary} href={GITHUB_URL} target="_blank" rel="noopener noreferrer">
            {t.contact.github}
          </a>
          {hasEmail && (
            <>
              <button type="button" className={styles.secondary} onClick={copy}>
                {t.contact.copyEmail}
              </button>
              <a className={styles.secondary} href={`mailto:${CONTACT_EMAIL}`}>
                {t.contact.sendEmail}
              </a>
            </>
          )}
        </div>
        <p className={styles.status} role="status" aria-live="polite">
          {copied ? t.contact.copied : ''}
        </p>
        <Signature />
      </div>
    </section>
  )
}
