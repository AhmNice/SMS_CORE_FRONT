import React from 'react'
import { Outlet } from 'react-router-dom'
import TopLoader from '../components/TopLoader'
import SessionChecker from '../hooks/Session'

const Layout = () => {
  return (
    <div>
       <SessionChecker/>
      <main>
        <TopLoader/>
        <Outlet/>
      </main>
    </div>
  )
}

export default Layout
