// apps/web/app/all-vacancies/[slug]/page.tsx

import AllVacanciesJobDetail from '@/components/layout/allvacancies/AllVacanciesJobDetail'

export const dynamic = "force-dynamic";
export const revalidate = 0;

interface Props {
  params: { sectorSlug: string; jobId: string };
}


export default function vacancyDetailPage({ params }: Props) {
  return (
    <></>
    // <AllVacanciesJobDetail params={params}/>
  )
}