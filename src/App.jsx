import './App.css'
import { useState } from 'react'
import FormWorkspace from './components/FormWorkspace';
import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
function App() {
  const [field,setFields]=useState([]);
  return (
  <>
  <FormWorkspace/>
  </>
  )
}

export default App