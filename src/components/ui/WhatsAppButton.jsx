'use client';

import { MessageCircle } from 'lucide-react';

export default function WhatsAppButton({ onClick, unreadCount = 0, className = '', size = 'default' }) {
    const sizeClasses = {
        small: 'p-1.5 sm:p-2',
        default: 'p-2',
        large: 'p-3'
    };

    const iconSizes = {
        small: 'w-3 h-3 sm:w-4 sm:h-4',
        default: 'w-4 h-4 sm:w-5 sm:h-5',
        large: 'w-5 h-5 sm:w-6 sm:h-6'
    };

    return (
        <button
            onClick={onClick}
            className={`relative ${sizeClasses[size]} hover:bg-white/60 rounded-lg transition group ${className}`}
            title="WhatsApp"
        >
            <MessageCircle className={`${iconSizes[size]} text-gray-500 group-hover:text-green-600`} />
            {unreadCount > 0 && (
                <span className="absolute -top-1 -right-1 bg-red-500 text-white text-[10px] font-bold rounded-full w-4 h-4 flex items-center justify-center">
                    {unreadCount > 9 ? '9+' : unreadCount}
                </span>
            )}
        </button>
    );
}
