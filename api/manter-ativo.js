/**
 * Mantém o projeto do Supabase ativo.
 *
 * O plano gratuito do Supabase pausa o projeto depois de alguns dias sem
 * atividade no banco. Esta função faz uma consulta mínima — o id de uma
 * narrativa publicada — e é chamada uma vez por dia pelo cron da Vercel
 * (ver `crons` em vercel.json). Uma consulta pela API REST chega ao Postgres,
 * que é o que conta como atividade.
 *
 * Usa a mesma URL e a mesma anon key do site (variáveis VITE_SUPABASE_* que a
 * Vercel já tem). A anon key é pública por desenho; a consulta passa pela RLS
 * como qualquer visitante e só enxerga narrativas publicadas.
 *
 * Se a variável CRON_SECRET existir na Vercel, só o cron dela consegue chamar
 * a função: a Vercel manda `Authorization: Bearer <CRON_SECRET>` sozinha.
 * Sem ela a rota fica aberta, o que é inofensivo — quem chamar só provoca a
 * mesma consulta de leitura.
 */
export async function GET(request) {
    const segredo = process.env.CRON_SECRET;
    if (segredo && request.headers.get('authorization') !== `Bearer ${segredo}`) {
        return Response.json({ ok: false, erro: 'não autorizado' }, { status: 401 });
    }

    const url = process.env.VITE_SUPABASE_URL?.trim().replace(/\/+$/, '');
    const chave = process.env.VITE_SUPABASE_ANON_KEY?.trim();
    if (!url || !chave) {
        return Response.json(
            { ok: false, erro: 'VITE_SUPABASE_URL ou VITE_SUPABASE_ANON_KEY ausente' },
            { status: 500 }
        );
    }

    const quando = new Date().toISOString();
    try {
        const resposta = await fetch(`${url}/rest/v1/narrativas?select=id&limit=1`, {
            headers: { apikey: chave, Authorization: `Bearer ${chave}` },
            signal: AbortSignal.timeout(15000),
        });

        // Status de erro vira 502 para a falha aparecer nos logs do cron.
        return Response.json(
            { ok: resposta.ok, supabase: resposta.status, quando },
            { status: resposta.ok ? 200 : 502 }
        );
    } catch (erro) {
        return Response.json(
            { ok: false, erro: String(erro?.message ?? erro), quando },
            { status: 502 }
        );
    }
}
