export const metadata = {
  title: "Excluir conta — MacroForge",
  description:
    "Como solicitar a exclusão da sua conta MacroForge e quais dados são removidos.",
};

export default function ExcluirConta() {
  return (
    <main className="min-h-screen text-white pt-32 lg:pt-28 px-6 pb-12">
      <div className="max-w-3xl mx-auto">
        <h1 className="text-3xl font-bold mb-2">Excluir minha conta</h1>
        <p className="text-gray-500 text-sm mb-8">Última atualização: 20 de junho de 2026</p>

        <div className="space-y-6 text-gray-300 text-sm leading-relaxed">

          <section>
            <h2 className="text-lg font-bold text-white mb-2">1. Visão geral</h2>
            <p>
              Esta página explica como solicitar a exclusão permanente da sua conta MacroForge
              (aplicativo Android <strong>com.henrique.macroforge</strong>) e de todos os dados
              pessoais associados a ela. A exclusão é gratuita e pode ser solicitada a qualquer momento.
            </p>
          </section>

          <section>
            <h2 className="text-lg font-bold text-white mb-2">2. Como solicitar</h2>
            <p>
              Envie um pedido de exclusão por um dos canais abaixo, usando o
              {" "}<strong>mesmo e-mail cadastrado na sua conta</strong>, com o assunto
              {" "}<strong>&quot;Excluir conta&quot;</strong>:
            </p>
            <ul className="list-disc pl-6 mt-2 space-y-1">
              <li>
                E-mail:{" "}
                <a
                  href="mailto:henrique_alves98@outlook.com?subject=Excluir%20conta"
                  className="text-amber-500 hover:underline"
                >
                  henrique_alves98@outlook.com
                </a>
              </li>
              <li>
                WhatsApp:{" "}
                <a href="https://wa.me/5581973197753" className="text-amber-500 hover:underline">
                  +55 81 97319-7753
                </a>
              </li>
            </ul>
            <p className="mt-2">
              Para sua segurança, confirmamos a identidade pelo e-mail de cadastro antes de
              processar a exclusão. Não é necessário informar senha.
            </p>
          </section>

          <section>
            <h2 className="text-lg font-bold text-white mb-2">3. Dados que são excluídos</h2>
            <p>Ao processar o pedido, removemos permanentemente:</p>
            <ul className="list-disc pl-6 mt-2 space-y-1">
              <li>Dados de cadastro: nome, e-mail e senha</li>
              <li>Dados opcionais de perfil: WhatsApp, país, estado e cidade</li>
              <li>Chaves de ativação e vínculo com o dispositivo (ANDROID_ID)</li>
              <li>Histórico de licenças associado à conta</li>
            </ul>
            <p className="mt-2">
              Os macros que você cria ficam armazenados <strong>somente no seu aparelho</strong> e
              nunca são enviados para nossos servidores. Para apagá-los, desinstale o aplicativo ou
              limpe os dados do app nas configurações do Android.
            </p>
          </section>

          <section>
            <h2 className="text-lg font-bold text-white mb-2">4. Dados retidos (e por quanto tempo)</h2>
            <p>
              Por obrigação legal e fiscal, registros de transações de pagamento podem ser mantidos
              de forma <strong>anonimizada</strong> (sem vincular à sua identidade) pelo prazo exigido
              pela legislação aplicável. Os pagamentos são processados pelo Mercado Pago e seguem a
              política de retenção do próprio provedor — não armazenamos dados de cartão.
            </p>
          </section>

          <section>
            <h2 className="text-lg font-bold text-white mb-2">5. Prazo</h2>
            <p>
              Sua conta e os dados pessoais associados são excluídos em até
              {" "}<strong>30 dias</strong> após a confirmação do pedido. Em geral o processo é
              concluído em poucos dias úteis. Você recebe uma confirmação por e-mail quando a
              exclusão for concluída.
            </p>
          </section>

          <section>
            <h2 className="text-lg font-bold text-white mb-2">6. Antes de excluir</h2>
            <ul className="list-disc pl-6 space-y-1">
              <li>A exclusão é <strong>permanente e irreversível</strong>.</li>
              <li>
                Licenças e assinaturas ativas são encerradas — uma licença já consumida não é
                reembolsada pela exclusão da conta.
              </li>
              <li>
                Se você assinou pela Google Play, cancele a renovação automática também em
                {" "}<strong>Play Store &gt; Assinaturas</strong> para evitar cobranças futuras.
              </li>
            </ul>
          </section>

          <section>
            <h2 className="text-lg font-bold text-white mb-2">7. Contato</h2>
            <p>
              Henrique Alves de Oliveira<br />
              E-mail:{" "}
              <a
                href="mailto:henrique_alves98@outlook.com"
                className="text-amber-500 hover:underline"
              >
                henrique_alves98@outlook.com
              </a>
              <br />
              WhatsApp:{" "}
              <a href="https://wa.me/5581973197753" className="text-amber-500 hover:underline">
                +55 81 97319-7753
              </a>
            </p>
          </section>

        </div>
      </div>
    </main>
  );
}
