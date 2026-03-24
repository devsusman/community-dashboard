"use client";

import { useState, useEffect, useMemo } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Loader2, Activity, Users, Search } from "lucide-react";
import { PeopleStats } from "@/components/people/PeopleStats";
import { PeopleGrid } from "@/components/people/PeopleGrid";
import { ContributorDetail } from "@/components/people/ContributorDetail";
import { TeamSection } from "@/components/people/TeamSection";
import { type TeamMember } from "@/lib/team-data";
import { Input } from "@/components/ui/input";
import { useScrollRestoration } from "@/lib/hooks/useScrollRestoration";

interface ContributorEntry {
  username: string;
  name: string | null;
  avatar_url: string;
  role: string;
  total_points: number;
  activity_breakdown: Record<string, { count: number; points: number }>;
  daily_activity: Array<{ date: string; count: number; points: number }>;
}

type PeopleResponse = {
  updatedAt: number;
  people: ContributorEntry[];
  coreTeam: TeamMember[];
  alumni: TeamMember[];
};

async function fetchPeople(): Promise<PeopleResponse> {
  const base = process.env.NEXT_PUBLIC_BASE_URL;
  const apiUrl = base ? `${base}/api/people` : "/api/people";

  try {
    const res = await fetch(apiUrl, { cache: "no-store" });
    if (!res.ok) return { updatedAt: 0, people: [], coreTeam: [], alumni: [] };
    return res.json();
  } catch {
    return { updatedAt: 0, people: [], coreTeam: [], alumni: [] };
  }
}

export default function PeoplePage() {
  const [people, setPeople] = useState<ContributorEntry[]>([]);
  const [coreTeam, setCoreTeam] = useState<TeamMember[]>([]);
  const [alumni, setAlumni] = useState<TeamMember[]>([]);
  const [updatedAt, setUpdatedAt] = useState<number | null>(null);
  const [selectedContributor, setSelectedContributor] = useState<ContributorEntry | null>(null);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");

  const { saveScrollPosition } = useScrollRestoration({ isActive: !selectedContributor });

  useEffect(() => {
    const loadData = async () => {
      const data = await fetchPeople();
      setPeople(data.people);
      setCoreTeam(data.coreTeam || []);
      setAlumni(data.alumni || []);
      setUpdatedAt(data.updatedAt);
      setLoading(false);
    };
    loadData();
  }, []);

  const filteredPeople = useMemo(() => {
    if (!searchQuery.trim()) return people;
    const query = searchQuery.toLowerCase();
    return people.filter((p) =>
      (p.name || "").toLowerCase().includes(query) ||
      p.username.toLowerCase().includes(query)
    );
  }, [people, searchQuery]);

  if (selectedContributor) {
    return (
      <ContributorDetail
        contributor={selectedContributor}
        onBack={() => setSelectedContributor(null)}
      />
    );
  }

  return (
    <div className="mx-auto px-4 py-8 max-w-7xl">

      {/* 🔥 Improved Header */}
      <div className="mb-12 text-center">
        <h1 className="text-5xl font-extrabold tracking-tight">
          <span className="text-black dark:text-white">Our </span>
          <span className="text-emerald-600 dark:text-emerald-400">People</span>
        </h1>

        <p className="text-lg text-muted-foreground max-w-2xl mx-auto mt-4">
          Meet the team who made CircuitVerse possible.
        </p>

        {updatedAt && (
          <div className="flex items-center justify-center gap-2 text-sm text-muted-foreground mt-2">
            <Activity className="w-4 h-4" />
            <span>Updated {new Date(updatedAt).toLocaleString()}</span>
          </div>
        )}
      </div>

      {!loading && (
        <>
          <TeamSection
            title="Core Team"
            description="The dedicated team members who lead and maintain CircuitVerse."
            members={coreTeam}
            teamType="core"
          />

          <TeamSection
            title="Alumni"
            description="Former team members who contributed to CircuitVerse."
            members={alumni}
            teamType="alumni"
          />

          {/* 🔥 Improved Contributors Section */}
          <section id="contributors" className="mb-16 scroll-mt-28">

            <div className="mb-8">
              <h2 className="text-2xl font-semibold border-b pb-2">
                <span className="text-black dark:text-white">Community </span>
                <span className="text-[#42B883]">Contributors</span>
              </h2>

              <p className="text-lg text-muted-foreground max-w-3xl mt-4">
                Amazing community members contributing through code and more.
              </p>
            </div>

            <div className="flex flex-col gap-6">

              <PeopleStats
                contributors={filteredPeople}
                allContributors={people}
                onContributorClick={(c) => {
                  saveScrollPosition();
                  setSelectedContributor(c);
                }}
              />

              <div className="flex items-center justify-between gap-4 py-6">
                <div className="flex items-center gap-2">
                  <Users className="w-5 h-5 text-muted-foreground" />
                  <span className="text-2xl font-bold">
                    {filteredPeople.length} Contributors
                  </span>
                </div>

                <div className="relative w-full sm:w-72">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input
                    placeholder="Search..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pl-9"
                  />
                </div>
              </div>

              <PeopleGrid
                contributors={filteredPeople}
                onContributorClick={(c) => {
                  saveScrollPosition();
                  setSelectedContributor(c);
                }}
                viewMode="grid"
                loading={false}
              />
            </div>
          </section>
        </>
      )}
    </div>
  );
}
