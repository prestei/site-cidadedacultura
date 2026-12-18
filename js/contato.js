/**
 * Contato e links oficiais (fonte: site Wix e canais da Cidade da Cultura).
 */
(function () {
  const CONTATO = {
    whatsapp: "5575983189197",
    whatsappDisplay: "(75) 98318-9197",
    whatsappMessage:
      "Olá! Vim pelo site da Cidade da Cultura e gostaria de mais informações.",
    whatsappReservaMessage:
      "Olá! Gostaria de reservar uma mesa na Cidade da Cultura.",
    telefone: "(75) 3224-1238",
    telefoneTel: "+557532241238",
    celular: "(75) 9977-3438",
    celularTel: "+557599773438",
    email: "asacidadedacultura@gmail.com",
    horario: "Quinta a sábado, a partir das 18h",
    enderecoLinha1: "Rua H, 170 · Conjunto João Paulo II",
    enderecoLinha2: "Mangabeira · Feira de Santana · BA",
    fundacao: "12 de julho de 2004",
    videoApresentacaoId: "IBxdCDDig8c",
    links: {
      siteAtual: "https://cidadedacultura.wixsite.com/cidadedacultura",
      sobre: "https://cidadedacultura.wixsite.com/cidadedacultura/a-cidade-da-cultura",
      mestreAsa: "https://cidadedacultura.wixsite.com/cidadedacultura/about-1",
      cardapio: "https://cidadedacultura.wixsite.com/cidadedacultura/sobre-3",
      localizacao: "https://cidadedacultura.wixsite.com/cidadedacultura/location",
      agendaMemoria:
        "https://cidadedacultura.wixsite.com/cidadedacultura/no-palco-da-cidade-da-cultura-2007-1",
      projetos: "https://cidadedacultura.wixsite.com/cidadedacultura/14a-semana-de-museus",
      tabareu: "https://cidadedacultura.wixsite.com/cidadedacultura/about-2",
      foliaReis: "https://cidadedacultura.wixsite.com/cidadedacultura/folia-de-reis",
      memoriaCantada: "https://cidadedacultura.wixsite.com/cidadedacultura/videos",
      operaNegra:
        "https://cidadedacultura.wixsite.com/cidadedacultura/a-%C3%B3pera-negra-do-portal-do-sert%C3%A3o",
      agendaInstagram: "https://www.instagram.com/cidadedacultura_/",
      youtube: "https://www.youtube.com/user/cidadedacultura1",
      instagram: "https://www.instagram.com/cidadedacultura_/",
    },
  };

  const whatsappUrl = `https://wa.me/${CONTATO.whatsapp}?text=${encodeURIComponent(CONTATO.whatsappMessage)}`;
  const whatsappReservaUrl = `https://wa.me/${CONTATO.whatsapp}?text=${encodeURIComponent(CONTATO.whatsappReservaMessage)}`;

  document.querySelectorAll("[data-whatsapp-link]").forEach((el) => {
    const url = el.hasAttribute("data-whatsapp-reserva")
      ? whatsappReservaUrl
      : whatsappUrl;
    el.setAttribute("href", url);
  });

  document.querySelectorAll("[data-email-link]").forEach((el) => {
    el.setAttribute("href", `mailto:${CONTATO.email}`);
  });

  document.querySelectorAll("[data-phone-link]").forEach((el) => {
    const kind = el.getAttribute("data-phone-link");
    if (kind === "fixo") el.setAttribute("href", `tel:${CONTATO.telefoneTel}`);
    else if (kind === "celular") el.setAttribute("href", `tel:${CONTATO.celularTel}`);
  });

  window.CidadeDaCulturaContato = {
    ...CONTATO,
    whatsappUrl,
    whatsappReservaUrl,
  };
})();