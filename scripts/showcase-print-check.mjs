import assert from 'node:assert/strict';

export async function printTaggedPdf(page) {
  const session = await page.context().newCDPSession(page);
  try {
    const { data } = await session.send('Page.printToPDF', {
      printBackground: true,
      preferCSSPageSize: true,
      generateTaggedPDF: true,
      transferMode: 'ReturnAsBase64',
    });
    const pdf = Buffer.from(data, 'base64');
    assert(pdf.includes('/StructTreeRoot'), 'Expected a tagged PDF for ' + page.url());
    return pdf;
  } finally {
    await session.detach();
  }
}
