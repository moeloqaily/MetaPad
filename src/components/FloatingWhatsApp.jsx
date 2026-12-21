import { MessageCircle } from 'lucide-react'

const WHATSAPP_NUMBER = '201062037805'
const DEFAULT_MESSAGE = 'أهلاً، عندي استفسار بخصوص تابلت HUAWEI MatePad Pro 13.2" إصدار الجامعة.'

export default function FloatingWhatsApp() {
  const url = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(DEFAULT_MESSAGE)}`

  return (
    <a
      href={url}
      target="_blank"
      rel="noopener noreferrer"
      className="whatsapp-fab"
      aria-label="تواصل معنا عبر واتساب"
    >
      <MessageCircle size={22} />
      <span className="whatsapp-fab-label">اسألنا واتساب</span>
    </a>
  )
}
