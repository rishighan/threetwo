import React, { ReactElement, useId, useState } from "react";
import { Alert, Button, Spinner, Icon, PublisherLogo, Pill } from "../../../ui/primitives";
import { map } from "lodash";
import Card from "../../../ui/data-display/Carda";
import Header from "../../../ui/layout/Header";
import ellipsize from "ellipsize";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import useEmblaCarousel from "embla-carousel-react";
import { postWant, type MarkState } from "../../Search/search.api";
import { toLocgWant } from "./pullList.want";
import { DatePickerField } from "../../../ui/forms";
import { format } from "date-fns";
import { LocgMetadata, useGetWeeklyPullListQuery } from "../../../../graphql/generated";

export const PullList = (): ReactElement => {
  const queryClient = useQueryClient();
  
  // datepicker. `startDate` is what the query sends: the string format the old dialog produced ("yyyy/MM/dd" when a day is
  // picked; the initial value keeps its original "yyyy/M/dd"). It only ever holds a valid date.
  const date = new Date();
  const weekId = useId();
  const [inputValue, setInputValue] = useState<string>(
    format(date, "yyyy/M/dd"),
  );
  const [pickedDate, setPickedDate] = useState<Date>(date);
  // The picker always hands back a date; an empty value (never expected) keeps the last valid date and does not refetch.
  const handleDateChange = (d: Date | undefined) => {
    if (!d) return;
    setPickedDate(d);
    setInputValue(format(d, "yyyy/MM/dd"));
  };

  // embla carousel
  const [emblaRef] = useEmblaCarousel({
    loop: false,
    align: "start",
    containScroll: "trimSnaps",
    slidesToScroll: 1,
  });

  const {
    data: pullListData,
    isSuccess,
    isLoading,
    isError,
  } = useGetWeeklyPullListQuery({
    input: {
      startDate: inputValue,
      pageSize: 15,
      currentPage: 1,
      // Base covers only for now: paginate by issue, variants are classified upstream but not shown here yet.
      groupVariants: true,
    },
  });

  // Transform the data to match the old structure
  const pullList = pullListData ? { data: pullListData.getWeeklyPullList } : undefined;

  // Per card (keyed by its LoCG id): what markWanted answered, so the card shows Wanted / In library.
  const [marked, setMarked] = useState<Record<string, MarkState>>({});
  const markItem = useMutation({
    mutationFn: ({ want }: { want: NonNullable<ReturnType<typeof toLocgWant>> }) => postWant(want),
    onSuccess: (state, { want }) => {
      setMarked((m) => ({ ...m, [want.locgId]: state }));
      queryClient.invalidateQueries({ queryKey: ["wanted"] });
    },
  });

  return (
    <>
      {/* TODO: Switch iconClassNames to Solar icon */}
      <Header
          headerContent="Discover"
          subHeaderContent={
            <span>
              Pull List aggregated for the week from{" "}
              <span className="underline">
                <a href="https://leagueofcomicgeeks.com">
                  League Of Comic Geeks
                </a>
                <Icon icon="icon-[solar--arrow-right-up-linear]" size="inline" />
              </span>
            </span>
          }
          iconClassNames="mr-2"
          link="/pull-list/all/"
        />
        {/* heading: "Releases for the week of [date]", one baseline-aligned line that wraps on narrow screens */}
        <div role="group" aria-label="Pull list week" className="my-3 mb-3 flex flex-wrap items-baseline gap-2">
          <label id={`${weekId}-label`} htmlFor={weekId} className="text-base font-medium text-slate-700 dark:text-slate-200">
            Releases for the week of
          </label>
          <DatePickerField id={weekId} variant="picker" value={pickedDate} onChange={handleDateChange} />
        </div>
      <div className="mr-[calc(-1*(1rem+max(0px,(100vw-80rem)/2)))] sm:mr-[calc(-1*(1.5rem+max(0px,(100vw-80rem)/2)))] lg:mr-[calc(-1*(2rem+max(0px,(100vw-80rem)/2)))]">
        {markItem.error && <Alert tone="danger" title="Could not mark wanted">{markItem.error.message}</Alert>}
        {isSuccess && !isLoading && (
          <div className="overflow-hidden" ref={emblaRef}>
            <div className="flex">
              {map(pullList?.data.result, (issue: LocgMetadata, idx: number) => {
                const want = toLocgWant(issue);
                const state = want && marked[want.locgId];
                return (
                  <div
                    key={idx}
                    className="flex-[0_0_200px] min-w-0 sm:flex-[0_0_220px] md:flex-[0_0_240px] lg:flex-[0_0_260px] xl:flex-[0_0_280px] pr-[15px]"
                  >
                    <Card
                      orientation={"vertical-2"}
                      imageUrl={issue.cover || undefined}
                      hasDetails
                      title={ellipsize(issue.name || 'Unknown', 25)}
                    >
                      <div className="px-1">
                        <div className="mb-2">
                          {issue.publisher && (
                            <PublisherLogo
                              name={issue.publisher}
                              size="sm"
                              colorClassName="text-slate-900 dark:text-white"
                            />
                          )}
                        </div>
                        <div className="flex flex-row justify-end">
                          {state ? (
                            <Pill tone={state === "owned" ? "success" : "info"}>{state === "owned" ? "In library" : "Wanted"}</Pill>
                          ) : (
                            <Button
                              variant="primary"
                              size="sm"
                              icon="icon-[solar--add-square-bold-duotone]"
                              className="mb-2"
                              disabled={!want || markItem.isPending}
                              loading={markItem.isPending && markItem.variables?.want.locgId === want?.locgId}
                              onClick={() => want && markItem.mutate({ want })}
                            >
                              Want
                            </Button>
                          )}
                        </div>
                      </div>
                    </Card>
                  </div>
                );
              })}
            </div>
          </div>
        )}
        {isLoading && <div><Spinner label="Loading..." /></div>}
        {isError && <div>An error occurred while retrieving the pull list.</div>}
      </div>
    </>
  );
};

export default PullList;
