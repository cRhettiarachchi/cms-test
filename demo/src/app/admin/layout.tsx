import config from '@payload-config'
import '@payloadcms/next/css'
import { RootLayout, handleServerFunctions } from '@payloadcms/next/layouts'
import type { ServerFunctionClient } from 'payload'
import type { ReactNode } from 'react'
import { importMap } from './importMap.js'

const callServer: ServerFunctionClient = async (args) => {
  'use server'
  return handleServerFunctions({ config, importMap, ...args })
}

export default function Layout({ children }: { children: ReactNode }) {
  return <RootLayout config={config} importMap={importMap} serverFunction={callServer}>
    {children}
  </RootLayout>
}
