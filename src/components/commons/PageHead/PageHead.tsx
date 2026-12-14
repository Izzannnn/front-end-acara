import Head from "next/head";

interface PropTypes {
  title?: string;
  description?: string;
}

const DEFAULT_DESCRIPTION = "Cari konser dan festival musik, pesan tiket, dan simpan e-ticket QR di TixLy.";

const PageHead = (props: PropTypes) => {
  const { title = "TixLy | Tiket Acara Musik", description = DEFAULT_DESCRIPTION } = props;

  return (
    <Head>
      <meta charSet="UTF-8" />
      <meta name="viewport" content="width=device-width, initial-scale=1.0" />
      <title>{title}</title>
      <meta name="description" content={description} />
      <link rel="icon" href="/images/general/logo.svg" type="image/svg+xml" />
    </Head>
  );
};

export default PageHead;
