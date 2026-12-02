import { createFileRoute } from '@tanstack/react-router';
import { ExpenseTypeSettings } from '../my_components/ExpenseTypeSettings';
import ContentCard from '../my_components/General/ContentCard';

export const Route = createFileRoute('/settings')({
  component: RouteComponent,
})

function RouteComponent() {

  return <ContentCard title={"Types"}>
    <ExpenseTypeSettings /> 
  </ContentCard>
}
