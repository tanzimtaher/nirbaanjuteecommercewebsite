'use client'

import Link from 'next/link'
import { useState } from 'react'
import { useCart } from '@/lib/cart-context'
import { useSession, signOut } from 'next-auth/react'

export default function Navigation() {
  const [isMenuOpen, setIsMenuOpen] = useState(false)
  const { getCartItemCount } = useCart()
  const { data: session } = useSession()
  const cartItemCount = getCartItemCount()

  return (
    <nav className="bg-white shadow-sm border-b">
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link href="/" className="text-2xl font-bold text-green-600">
            Nirbaan Jute
          </Link>

          {/* Desktop Menu */}
          <div className="hidden md:flex items-center space-x-8">
            <Link href="/shop" className="text-gray-700 hover:text-green-600 transition-colors">
              Shop
            </Link>
            <Link href="/tote-bag" className="text-gray-700 hover:text-green-600 transition-colors">
              Tote Bags
            </Link>
            <Link href="/jute-basket" className="text-gray-700 hover:text-green-600 transition-colors">
              Jute Baskets
            </Link>
            <Link href="/about/our-process" className="text-gray-700 hover:text-green-600 transition-colors">
              Our Process
            </Link>
            <Link href="/contact" className="text-gray-700 hover:text-green-600 transition-colors">
              Contact
            </Link>
          </div>

                {/* Cart & Auth & Mobile Menu Button */}
                <div className="flex items-center space-x-4">
                  <Link href="/cart" className="relative text-gray-700 hover:text-green-600 transition-colors">
                    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 3h2l.4 2M7 13h10l4-8H5.4m0 0L7 13m0 0l-2.5 5M7 13l2.5 5m6-5v6a2 2 0 01-2 2H9a2 2 0 01-2-2v-6m8 0V9a2 2 0 00-2-2H9a2 2 0 00-2 2v4.01" />
                    </svg>
                    {cartItemCount > 0 && (
                      <span className="absolute -top-2 -right-2 bg-green-600 text-white text-xs rounded-full h-5 w-5 flex items-center justify-center">
                        {cartItemCount}
                      </span>
                    )}
                  </Link>

                  {session ? (
                    <div className="flex items-center space-x-2">
                      <span className="text-sm text-gray-700">
                        Hello, {session.user?.name || session.user?.email}
                      </span>
                      {session.user?.role === 'ADMIN' && (
                        <Link
                          href="/admin"
                          className="text-sm text-green-600 hover:text-green-700 font-medium"
                        >
                          Admin
                        </Link>
                      )}
                      <button
                        onClick={() => signOut()}
                        className="text-sm text-gray-600 hover:text-gray-800"
                      >
                        Sign Out
                      </button>
                    </div>
                  ) : (
                    <div className="flex items-center space-x-2">
                      <Link
                        href="/auth/signin"
                        className="text-sm text-gray-600 hover:text-gray-800"
                      >
                        Sign In
                      </Link>
                      <Link
                        href="/auth/signup"
                        className="text-sm bg-green-600 text-white px-3 py-1 rounded-md hover:bg-green-700"
                      >
                        Sign Up
                      </Link>
                    </div>
                  )}
            
            {/* Mobile menu button */}
            <button
              onClick={() => setIsMenuOpen(!isMenuOpen)}
              className="md:hidden text-gray-700 hover:text-green-600 transition-colors"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
              </svg>
            </button>
          </div>
        </div>

        {/* Mobile Menu */}
        {isMenuOpen && (
          <div className="md:hidden border-t">
            <div className="px-2 pt-2 pb-3 space-y-1">
              <Link
                href="/shop"
                className="block px-3 py-2 text-gray-700 hover:text-green-600 transition-colors"
                onClick={() => setIsMenuOpen(false)}
              >
                Shop
              </Link>
              <Link
                href="/tote-bag"
                className="block px-3 py-2 text-gray-700 hover:text-green-600 transition-colors"
                onClick={() => setIsMenuOpen(false)}
              >
                Tote Bags
              </Link>
              <Link
                href="/jute-basket"
                className="block px-3 py-2 text-gray-700 hover:text-green-600 transition-colors"
                onClick={() => setIsMenuOpen(false)}
              >
                Jute Baskets
              </Link>
              <Link
                href="/about/our-process"
                className="block px-3 py-2 text-gray-700 hover:text-green-600 transition-colors"
                onClick={() => setIsMenuOpen(false)}
              >
                Our Process
              </Link>
              <Link
                href="/contact"
                className="block px-3 py-2 text-gray-700 hover:text-green-600 transition-colors"
                onClick={() => setIsMenuOpen(false)}
              >
                Contact
              </Link>
            </div>
          </div>
        )}
      </div>
    </nav>
  )
}
