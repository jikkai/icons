import type { IHomeProps } from './home.js'
import { Home } from './home.js'

export default function HomePage(props: Pick<IHomeProps, 'components'>) {
  return <Home {...props} locale="zh-CN" />
}
