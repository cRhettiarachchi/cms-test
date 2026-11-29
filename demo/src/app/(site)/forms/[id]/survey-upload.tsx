import { useEffect, useState } from 'react'
import { imageAccept, isSurveyImage, megabyte } from '../../../../survey-images'
import type { SurveyCopy } from './survey-copy'
import type { SurveyField } from './survey-progress'
import { Icon } from './survey-icon'
import s from './survey.module.css'

type Upload = Extract<SurveyField, { blockType: 'upload' }>
const shouldResize = (file: File) => file.size > 4 * megabyte && /^image\/(jpeg|png|webp)$/.test(file.type)

export function estimatedBytes(files: File[]) {
  return files.reduce((sum, f) => sum + (shouldResize(f) ? 4 * megabyte : f.size), 0)
}

export async function prepareImage(file: File) {
  if (!shouldResize(file)) return file
  try {
    const bitmap = await createImageBitmap(file)
    const scale = Math.min(1, 3000 / Math.max(bitmap.width, bitmap.height))
    const canvas = document.createElement('canvas')
    canvas.width = Math.round(bitmap.width * scale)
    canvas.height = Math.round(bitmap.height * scale)
    canvas.getContext('2d')!.drawImage(bitmap, 0, 0, canvas.width, canvas.height)
    bitmap.close()
    const blob = await new Promise<Blob | null>(resolve => canvas.toBlob(resolve, 'image/jpeg', 0.9))
    if (blob && blob.size < file.size) return new File([blob], file.name.replace(/\.[^.]+$/, '') + '.jpg', { type: 'image/jpeg' })
  } catch { /* Keep the original if this browser cannot decode the image. */ }
  return file
}

function Thumbnail({ file }: { file: File }) {
  const [url, setUrl] = useState('')
  useEffect(() => {
    if (!/^image\/(jpeg|png|gif|webp|avif|bmp|svg\+xml)$/.test(file.type)) return
    const src = URL.createObjectURL(file)
    setUrl(src)
    return () => URL.revokeObjectURL(src)
  }, [file])
  return url ? <img src={url} alt={file.name} /> : <div className={s.fileTile}>
    <Icon name="image" /><strong>{file.name.split('.').pop()?.toUpperCase()}</strong><small>{file.name}</small>
  </div>
}

export function UploadQuestion({ field, files, copy, onChange }: { field: Upload; files: File[]; copy: SurveyCopy; onChange: (files: File[]) => void }) {
  const [over, setOver] = useState(false)
  const max = field.multiple ? field.maxFiles ?? Infinity : 1
  const id = 'q-' + field.name
  if (!field.imageGallery) return <input className={s.input} id={id} name={field.name} type="file" multiple={!!field.multiple}
    accept={field.mimeTypes?.map(type => type.mimeType).join(',') || undefined}
    onChange={event => onChange(Array.from(event.target.files ?? []))} />

  function add(newFiles: FileList | null) {
    const images = Array.from(newFiles ?? []).filter(file => isSurveyImage(file.name, file.type))
    onChange([...files, ...images].slice(0, max))
  }
  const picker = <label className={files.length ? s.addTile : s.dropzone} data-over={over}
    onDragOver={event => { event.preventDefault(); setOver(true) }} onDragLeave={() => setOver(false)}
    onDrop={event => { event.preventDefault(); setOver(false); add(event.dataTransfer.files) }}>
    <input id={id} name={field.name} type="file" accept={imageAccept} multiple={!!field.multiple} aria-label={copy.addImages}
      onChange={event => { add(event.target.files); event.target.value = '' }} />
    <span className={files.length ? undefined : s.dropIcon}><Icon name="plus" /></span>
    <span className={files.length ? undefined : s.dropTitle}>{files.length ? copy.add : copy.addImages}</span>
    {!files.length && <span className={s.hint}>{copy.imageHint}</span>}
  </label>
  if (!files.length) return picker
  const used = Math.round(estimatedBytes(files) / megabyte * 10) / 10
  return <>
    <div className={s.thumbs}>{files.map((file, i) => <div className={s.thumb} key={file.name + '-' + file.lastModified + '-' + i}>
      <Thumbnail file={file} />
      <button type="button" aria-label={copy.remove + ' · ' + file.name} onClick={() => onChange(files.filter((_, j) => i !== j))}><Icon name="x" /></button>
    </div>)}{files.length < max && picker}</div>
    {field.maxTotalMB && <p className={s.help} data-over={used > field.maxTotalMB}>{copy.size(used, field.maxTotalMB)}</p>}
  </>
}
