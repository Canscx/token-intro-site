import { useRef } from 'react'
import { Download, FileSpreadsheet, FileText, X, ZoomIn } from 'lucide-react'
import { resources } from '../content/resources'
import { assets } from '#assets/assets'
import { handleDownload } from '../lib/download'
import { Section } from './Section'
import s from './Resources.module.css'

const fileIcons = { bank: FileSpreadsheet, invoice: FileText }
const fileSources: Record<string, string> = { bank: assets.bankTemplate, invoice: assets.invoiceTemplate }

export function Resources() {
  const dialogRef = useRef<HTMLDialogElement>(null)

  return (
    <Section id="resources" title={resources.title} sub={resources.sub}>
      <div className={s.grid}>
        <div data-reveal>
          {resources.downloads.map((file) => {
            const Icon = fileIcons[file.id as keyof typeof fileIcons] ?? FileText
            const source = fileSources[file.id] ?? ''
            return (
              <div key={file.id} className={`${s.file} glow`} data-glow>
                <span className={s.fileIcon}>
                  <Icon size={22} strokeWidth={1.75} aria-hidden="true" />
                </span>
                <div>
                  <p className={s.fileName}>{file.name}</p>
                  <p className={s.fileKind}>
                    {file.kind} · {file.ext}
                  </p>
                </div>
                <a
                  className={`btn btn-secondary btn-sm ${s.download}`}
                  href={source}
                  download={file.filename}
                  onClick={(event) => handleDownload(event, source, file.filename)}
                  aria-label={`下载${file.name}`}
                >
                  <Download size={16} strokeWidth={2} aria-hidden="true" />
                  {file.action}
                </a>
              </div>
            )
          })}
          <p className={s.hint}>{resources.hint}</p>
        </div>

        <figure className={s.invoice} data-reveal style={{ '--delay': '80ms' } as React.CSSProperties}>
          <button
            type="button"
            className={s.invoiceBtn}
            onClick={() => dialogRef.current?.showModal()}
            aria-label={`${resources.invoice.zoom}：${resources.invoice.title}`}
          >
            <img
              src={assets.invoiceSample}
              alt={resources.invoice.alt}
              width={909}
              height={618}
              loading="lazy"
              decoding="async"
            />
            <span className={s.zoom} aria-hidden="true">
              <ZoomIn size={16} strokeWidth={2} />
              {resources.invoice.zoom}
            </span>
          </button>
          <figcaption className={s.caption}>
            <b>{resources.invoice.title}</b>。{resources.invoice.caption}
          </figcaption>
        </figure>
      </div>

      <dialog
        ref={dialogRef}
        className={s.dialog}
        aria-label={resources.invoice.title}
        onClick={(event) => {
          if (event.target === dialogRef.current) dialogRef.current?.close()
        }}
      >
        <div className={s.dialogInner}>
          <div className={s.dialogHead}>
            <p className={s.dialogTitle}>{resources.invoice.title}</p>
            <button type="button" className={s.close} onClick={() => dialogRef.current?.close()} aria-label={resources.invoice.close}>
              <X size={20} strokeWidth={1.75} aria-hidden="true" />
            </button>
          </div>
          <div className={s.dialogBody}>
            <img src={assets.invoiceSample} alt={resources.invoice.alt} width={909} height={618} />
          </div>
          <p className={s.dialogFoot}>{resources.invoice.caption}</p>
        </div>
      </dialog>
    </Section>
  )
}
