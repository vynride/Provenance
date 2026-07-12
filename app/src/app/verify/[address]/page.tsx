import VerifyClient from './VerifyClient';

export default async function VerifyAddressPage({
  params,
}: {
  params: Promise<{ address: string }>;
}) {
  const { address } = await params;
  return <VerifyClient address={address} />;
}
