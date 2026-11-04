import { createFileRoute, redirect } from '@tanstack/react-router';
import { pageHead } from '@/lib/page-head';
export const Route = createFileRoute('/expositores')({ head: () => pageHead('Patrocínio e exposição', 'A exposição no Fórum está associada a patrocínio e parceria. Não há venda de stands.'), beforeLoad: () => { throw redirect({ to: '/patrocinio', statusCode: 301 }); } });
