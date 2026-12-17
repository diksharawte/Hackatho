import { useEffect, useState } from 'react'
import api from '../api'

export default function ChargerInfo({ charger }) {
  const [info, setInfo] = useState(null)
  const [msg, setMsg] = useState('')

  const load = () =>
    api.get(`chargers/${charger.id}/info/`)
      .then((res) => setInfo(res.data))
      .catch(() => {})

  useEffect(() => { load() }, [charger.id])

  const report = async () => {
    try {
      const res = await api.post(`chargers/${charger.id}/report-fault/`)
      setMsg(res.data.status === 'faulty'
        ? 'Charger faulty mark ho gaya.'
        : 'Report mil gayi, dhanyavaad.')
      load()
    } catch (err) {
      setMsg(err.response?.data?.detail || 'Report ke liye pehle login karo.')
    }
  }

  if (!info) return null

  return (
    <div style={{ fontSize: 13, marginTop: 6 }}>
      <p>
        {info.waiting_minutes === 0
          ? 'Booking ke hisaab se abhi free hai.'
          : `Andaaza: lagbhag ${info.waiting_minutes} min wait (sirf bookings ke hisaab se).`}
      </p>
      <p>Aage ki bookings: {info.upcoming_bookings}</p>
      <p>Pichhle 2 ghante me faulty reports: {info.recent_fault_reports}</p>
      <button onClick={report}>Charger kharab hai</button>
      {msg && <p>{msg}</p>}
    </div>
  )
}