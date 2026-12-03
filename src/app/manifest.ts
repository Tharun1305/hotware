import { MetadataRoute } from 'next';

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'HOTWARE - Silicon Intelligence & Hardware Discovery Platform',
    short_name: 'HOTWARE',
    description: 'Understand the hardware. Compare the performance. Analyse historical prices. Make the right purchase.',
    start_url: '/',
    display: 'standalone',
    background_color: '#08080a',
    theme_color: '#08080a',
    icons: [
      {
        src: '/icon.svg',
        sizes: 'any',
        type: 'image/svg+xml',
      },
    ],
  };
}

