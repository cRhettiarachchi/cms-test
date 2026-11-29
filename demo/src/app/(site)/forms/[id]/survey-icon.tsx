import sprite from './survey-icons.svg'
import styles from './survey.module.css'

export function Icon({ name }: { name: string }) {
  return <svg className={styles.icon} aria-hidden="true" viewBox="0 0 24 24"><use href={sprite.src + '#' + name} /></svg>
}
