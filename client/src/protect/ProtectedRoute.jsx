import React from 'react'
import { Navigate, Outlet } from 'react-router-dom'
import { useAuth } from '../hook/useAuth'
import { motion } from 'framer-motion';


const ProtectedRoute = () => {
  const { isAuthenticated, loading } = useAuth();
  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="flex gap-2">
          {[0, 1, 2].map((i) => (
            <motion.div
              key={i}
              className="w-3 h-3 bg-blue-500 rounded-full"
              animate={{ y: [0, -12, 0] }}
              transition={{
                duration: 0.6,
                repeat: Infinity,
                delay: i * 0.2,
                ease: 'easeInOut',
              }}
            />
          ))}
        </div>
      </div>
    )
  }
  if (!isAuthenticated) {
    return (
      <Navigate to="/sing-in" replace />
    )
  }
  return (
    <Outlet />
  )
}

export default ProtectedRoute;

