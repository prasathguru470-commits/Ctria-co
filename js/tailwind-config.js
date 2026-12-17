/* Shared Tailwind theme – loaded by every page right after the Tailwind Play CDN script */
tailwind.config = {
    theme: {
        extend: {
            colors: {
                citrus: { DEFAULT: '#F7842B', light: '#FFB27A', soft: '#FFE6D2' },
                glow: '#FF9640',
                mist: '#EAF0F0',
                sand: '#EFEBE7',
                paper: '#F3F1EF',
                ink: '#2A2522'
            },
            fontFamily: {
                serif: ['"Cormorant Garamond"', 'Georgia', 'serif'],
                sans: ['Inter', 'system-ui', 'sans-serif']
            }
        }
    }
};