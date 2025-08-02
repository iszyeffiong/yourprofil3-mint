"use client"

import Link from "next/link"
import { X } from "lucide-react"

export default function Footer() {
  return (
    <footer className="w-full py-4 border-t flex flex-col justify-center items-center font-serif text-transparent bg-transparent border-transparent">
      <Link
        href="https://x.com/cedomislabs"
        target="_blank"
        rel="noopener noreferrer"
        className="flex items-center justify-center text-black hover:text-gray-700 transition-colors mb-2"
        aria-label="Visit our X (Twitter) page"
      >
        <X className="w-5 h-5" />
      </Link>
      <span className="text-sm text-black text-center">
        © 2025 yourprofil3 built by cedomislabs for cedomis. All rights reserved.
      </span>
    </footer>
  )
}
