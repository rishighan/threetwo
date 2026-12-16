import React, { ReactElement, useState } from "react";
import { Badge, Button, Spinner, Icon, PublisherLogo } from "../../../ui/primitives";
import { map } from "lodash";
import Card from "../../../ui/data-display/Carda";
import Header from "../../../ui/layout/Header";
import ellipsize from "ellipsize";

import axios from "axios";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import useEmblaCarousel from "embla-carousel-react";
import { LIBRARY_SERVICE_BASE_URI } from "../../../../constants/endpoints";
import { DatePickerField, Field } from "../../../ui/forms";
import { format } from "date-fns";
import { LocgMetadata, useGetWeeklyPullListQuery } from "../../../../graphql/generated";
import type { PullListProps } from "../../../../types";

export const PullList = (): ReactElement => {
  const queryClient = useQueryClient();
  
  // datepicker. `startDate` is what the query sends: the string format the old dialog produced ("yyyy/MM/dd" when a day is
  // picked; the initial value keeps its original "yyyy/M/dd"). It only ever holds a valid date.
  const date = new Date();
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
  const [emblaRef, emblaApi] = useEmblaCarousel({
    loop: false,
    align: "start",
    containScroll: "trimSnaps",
    slidesToScroll: 1,
  });

  const {
    data: pullListData,
    refetch,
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

  const { mutate: addToLibrary } = useMutation({
    mutationFn: async ({ sourceName, metadata }: { sourceName: string; metadata: any }) => {
      const comicBookMetadata = {
        importType: "new",
        payload: {
          rawFileDetails: {
            name: "",
          },
          importStatus: {
            isImported: true,
            tagged: false,
            matchedResult: {
              score: "0",
            },
          },
          sourcedMetadata: metadata || null,
          acquisition: { source: { wanted: true, name: sourceName } },
        },
      };
      
      return await axios.request({
        url: `${LIBRARY_SERVICE_BASE_URI}/rawImportToDb`,
        method: "POST",
        data: comicBookMetadata,
      });
    },
    onSuccess: () => {
      // Invalidate and refetch wanted comics queries
      queryClient.invalidateQueries({ queryKey: ["wantedComics"] });
    },
  });

  const next = () => {
    // sliderRef.slickNext();
  };
  const previous = () => {
    // sliderRef.slickPrev();
  };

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
        <div className="flex flex-row gap-5 mb-3">
          {/* select week */}
          <div className="flex flex-row gap-4 my-3">
            <div role="group" aria-label="Pull list week" className="flex flex-col gap-2">
              <Field label="Week of">
                {(c) => <DatePickerField {...c} variant="picker" value={pickedDate} onChange={handleDateChange} />}
              </Field>
              {inputValue && (
                <div className="text-sm">
                  Showing pull list for{" "}
                  <Badge icon="icon-[solar--calendar-bold-duotone]" className="mb-2">{inputValue}</Badge>
                </div>
              )}
            </div>
          </div>
        </div>
      <div className="mr-[calc(-1*(1rem+max(0px,(100vw-80rem)/2)))] sm:mr-[calc(-1*(1.5rem+max(0px,(100vw-80rem)/2)))] lg:mr-[calc(-1*(2rem+max(0px,(100vw-80rem)/2)))]">
        {isSuccess && !isLoading && (
          <div className="overflow-hidden" ref={emblaRef}>
            <div className="flex">
              {map(pullList?.data.result, (issue: LocgMetadata, idx: number) => {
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
                          <Button
                            variant="primary"
                            size="sm"
                            icon="icon-[solar--add-square-bold-duotone]"
                            className="mb-2"
                            onClick={() => addToLibrary({ sourceName: "locg", metadata: { locg: issue } })}
                          >
                            Want
                          </Button>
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
