'use client';
import { useState } from 'react';
import ProposedTournaments from './ProposedTournaments';
import TournamentModal from './TournamentModal';
import TournamentsList from './TournamentsList';

export default function TournamentContent({ tournaments, proposals }) {
  const [selected, setSelected] = useState(null);

  return (
    <>
      <ProposedTournaments proposals={proposals} />
      <TournamentsList setSelected={setSelected} tournaments={tournaments} />
      <TournamentModal selected={selected} setSelected={setSelected} />
    </>
  );
}
