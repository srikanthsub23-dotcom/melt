import { StrictMode } from 'react'
import { renderToString } from 'react-dom/server'
import { App } from './App'
export { shop } from './shop.config'
export const render = () => renderToString(<StrictMode><App /></StrictMode>)
