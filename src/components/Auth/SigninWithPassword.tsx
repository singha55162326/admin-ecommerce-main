// components/SigninWithPassword.tsx
"use client";
import { useState } from "react";
import { useAuthStore } from "@/store/auth/authStore";
import Link from "next/link";
import { Switch } from "@headlessui/react";
import { useRouter } from "next/navigation";

export default function SigninWithPassword() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const login = useAuthStore((s) => s.login);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      // ✅ เรียกใช้ login โดยไม่ต้องรอรับค่าคืน (return value)
      await login(username, password);

      // ✅ ใช้ router.push ได้เลย เพราะ Store จัดการสถานะให้แล้ว
      window.location.href = "/";
      // หรือใช้ router.push("/product-management");
    } catch (err) {
      // ✅ catch error ได้ตามปกติ
      setError("❌ Username หรือ Password ไม่ถูกต้อง");
    } finally {
      setLoading(false);
    }
  };

  // ... (ส่วน UI ที่เหลือเหมือนเดิม)
  return (
    <form onSubmit={handleSubmit}>
      <h2 className="text-3xl font-bold mb-6 text-center text-gray-800">
        Sign In
      </h2>

      {error && (
        <p className="p-3 mb-4 text-sm text-red-700 bg-red-100 rounded-lg dark:bg-red-200 dark:text-red-800" role="alert">
          {error}
        </p>
      )}

      {/* ช่องกรอกข้อมูล Username */}
      <div className="mb-4">
        <label className="sr-only" htmlFor="username">
          Username
        </label>
        <input
          id="username"
          type="text"
          placeholder="Username"
          className="w-full px-5 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 transition-colors duration-200"
          value={username}
          onChange={(e) => setUsername(e.target.value)}
        />
      </div>

      {/* ช่องกรอกข้อมูล Password */}
      <div className="mb-6">
        <label className="sr-only" htmlFor="password">
          Password
        </label>
        <input
          id="password"
          type="password"
          placeholder="Password"
          className="w-full px-5 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 transition-colors duration-200"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />
      </div>

      {/* Remember me และ Forgot Password */}
      <div className="flex items-center justify-between mb-6">
        <Switch.Group as="div" className="flex items-center">
          <Switch
            checked={false} 
            onChange={() => {}}
            className="relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <span
              className="inline-block h-4 w-4 transform rounded-full bg-white transition-transform"
            />
          </Switch>
          <Switch.Label as="span" className="ml-3 text-sm font-medium text-gray-700 cursor-pointer">
            Remember me
          </Switch.Label>
        </Switch.Group>
        <Link href="/auth/forgot-password" className="text-sm font-medium text-blue-600 hover:text-blue-500">
          Forgot Password?
        </Link>
      </div>

      {/* ปุ่ม Sign In */}
      <div className="mt-6">
        <button
          type="submit"
          className="w-full px-5 py-3 text-white bg-blue-600 rounded-lg font-semibold shadow-md hover:bg-blue-700 transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed"
          disabled={loading}
        >
          {loading ? (
            <span className="flex items-center justify-center">
              <svg className="w-5 h-5 mr-3 -ml-1 text-white animate-spin" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
              Signing In...
            </span>
          ) : (
            "Sign In"
          )}
        </button>
      </div>
    </form>
  );
}