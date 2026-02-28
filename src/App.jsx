import React from 'react'
import Routers from './Routers/Routers'
import './App.css'

const App = () => {
  return (
    <div className='app-shell'>
      <div className='app-shell-content'>
        <Routers />
      </div>
    </div>
  )
}

export default App
