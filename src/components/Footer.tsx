import { site } from '../content/site'
import { BrandMark } from './BrandMark'
import mark from './BrandMark.module.css'
import s from './Footer.module.css'

export function Footer() {
  return (
    <footer className={s.footer}>
      <div className={`container ${s.inner}`} data-reveal>
        <div className={s.brand}>
          <BrandMark size={32} className={mark.mark} />
          <div>
            <p className={s.brandName}>{site.brand.full}</p>
            <p className={s.brandTag}>{site.brand.motto}</p>
          </div>
        </div>
        <nav className={s.nav} aria-label="页脚导航">
          <ul>
            {site.nav.map((item) => (
              <li key={item.id}>
                <a href={item.href}>{item.label}</a>
              </li>
            ))}
          </ul>
        </nav>
      </div>
      <div className={`container ${s.legal}`} data-reveal>
        {site.footer.notes.map((note) => (
          <p key={note}>{note}</p>
        ))}
        {site.footer.icp ? (
          <p>
            <a className={s.icp} href={site.footer.icp.url} target="_blank" rel="noopener noreferrer">
              {site.footer.icp.text}
            </a>
          </p>
        ) : null}
        {site.contact ? (
          <p>
            {site.contact.phone ? `电话：${site.contact.phone}　` : ''}
            {site.contact.wechat ? `微信：${site.contact.wechat}　` : ''}
            {site.contact.email ? `邮箱：${site.contact.email}` : ''}
          </p>
        ) : null}
      </div>
    </footer>
  )
}
