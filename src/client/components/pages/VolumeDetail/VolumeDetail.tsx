import { isEmpty, isNil, isUndefined, map, partialRight, pick } from "lodash";
import React, { ReactElement, useState, useCallback } from "react";
import { useParams } from "react-router";
import { useQuery, useMutation } from "@tanstack/react-query";
import PotentialLibraryMatches from "./components/PotentialLibraryMatches";
import { Card } from "../../ui/data-display/Carda";
import SlidingPane from "react-sliding-pane";
import { convert } from "html-to-text";
import ellipsize from "ellipsize";
import {
  COMICVINE_SERVICE_URI,
  LIBRARY_SERVICE_BASE_URI,
} from "../../../constants/endpoints";
import axios from "axios";
import { Button, Icon, PublisherLogo } from "../../ui/primitives";
import { labelValue } from "../../ui/foundations";

interface VolumeDetailsProps {
  [key: string]: unknown;
}

interface ComicObjectData {
  sourcedMetadata: {
    comicvine: {
      id?: string;
      volumeInformation: {
        id: string;
        name: string;
        description?: string;
        image: {
          small_url: string;
        };
        publisher: {
          name: string;
        };
      };
    };
  };
}

interface IssueData {
  id: string;
  name: string;
  issue_number: string;
  description?: string;
  matches?: unknown[];
  image: {
    small_url: string;
    thumb_url: string;
  };
}

interface StoryArc {
  name?: string;
}

interface MatchItem {
  _id?: string;
  [key: string]: unknown;
}

interface ContentForSlidingPanel {
  [key: string]: {
    content: () => React.ReactNode;
  };
}

const VolumeDetails = (_props: VolumeDetailsProps): ReactElement => {
  // sliding panel config
  const [visible, setVisible] = useState(false);
  const [slidingPanelContentId, setSlidingPanelContentId] = useState("");
  const [matches, setMatches] = useState<MatchItem[]>([]);
  const [storyArcsData, setStoryArcsData] = useState<StoryArc[]>([]);
  const [active, setActive] = useState(1);

  // sliding panel init
  const contentForSlidingPanel: ContentForSlidingPanel = {
    potentialMatchesInLibrary: {
      content: () => {
        const ids = map(matches, partialRight(pick, "_id"));
        const matchIds = ids.map((id: MatchItem) => id._id).filter((id): id is string => !!id);
        return <PotentialLibraryMatches matches={matchIds} />;
      },
    },
  };

  // sliding panel handlers
  const openPotentialLibraryMatchesPanel = useCallback((potentialMatches: MatchItem[]) => {
    setSlidingPanelContentId("potentialMatchesInLibrary");
    setMatches(potentialMatches);
    setVisible(true);
  }, []);

  // Function to analyze issues (commented out but typed for future use)
  const analyzeIssues = useCallback((issues: IssueData[]) => {
    // dispatch(analyzeLibrary(issues));
    console.log("Analyzing issues:", issues);
  }, []);

  const { comicObjectId } = useParams<{ comicObjectId: string }>();

  const { data: comicObject, isSuccess: isComicObjectFetchedSuccessfully } =
    useQuery({
      queryFn: async () =>
        axios({
          url: `${LIBRARY_SERVICE_BASE_URI}/getComicBookById`,
          method: "POST",
          data: {
            id: comicObjectId,
          },
        }),
      queryKey: ["comicObject"],
    });

  // get issues for a series
  const {
    data: issuesForSeries,
    isSuccess,
    isFetching,
  } = useQuery({
    queryFn: async () =>
      await axios({
        url: `${COMICVINE_SERVICE_URI}/getIssuesForVolume`,
        method: "POST",
        data: {
          volumeId:
            comicObject?.data?.sourcedMetadata.comicvine.volumeInformation.id,
        },
      }),
    queryKey: ["issuesForSeries", comicObject?.data],
    enabled: !isUndefined(comicObject?.data),
  });
  // get story arcs
  const useGetStoryArcs = () => {
    return useMutation({
      mutationFn: async (comicObject: ComicObjectData) =>
        axios({
          url: `${COMICVINE_SERVICE_URI}/getResource`,
          method: "POST",
          data: {
            comicObject,
            resource: "issue",
            filter: `id:${comicObject?.sourcedMetadata.comicvine.id}`,
          },
        }),
      onSuccess: (data: { data: { results: StoryArc[] } }) => {
        setStoryArcsData(data?.data.results);
      },
    });
  };

  const {
    mutate: getStoryArcs,
    isIdle,
    isError,
    data,
    error,
    status,
  } = useGetStoryArcs();

  const IssuesInVolume = () => (
    <>
      {!isUndefined(issuesForSeries) ? (
        <Button onClick={() => analyzeIssues(issuesForSeries?.data || [])}>
          Analyze Library
        </Button>
      ) : null}
      <>
        {isSuccess &&
          issuesForSeries.data.map((issue: IssueData) => {
            return (
              <>
                <Card
                  key={issue.id}
                  imageUrl={issue.image.small_url}
                  orientation={"cover-only"}
                  hasDetails={false}
                />
                <span className="mr-1 text-sm font-medium text-slate-900 dark:text-white">
                  {issue.issue_number}
                </span>
                {/* TODO: Switch to Solar icon */}
                {!isEmpty(issue.matches) ? (
                  <>
                    <span className="icon">
                      <i></i>
                    </span>
                  </>
                ) : null}
              </>
            );
          })}
      </>
    </>
  );

  const Issues = () => (
    <>
      <article
        role="alert"
        className="mt-4 rounded-lg text-sm max-w-screen-md border-s-4 border-blue-500 bg-blue-50 p-4 dark:border-s-4 dark:border-blue-600 dark:bg-blue-300 dark:text-slate-600"
      >
        <div>
          You can add a single issue or the whole volume, and it will be added
          to the list of `Wanted` items.
        </div>
      </article>
      <div className="flex flex-wrap">
        {isSuccess &&
          issuesForSeries?.data.map((issue: IssueData) => {
            return (
              <div className="my-3 dark:bg-slate-400 bg-slate-300 p-4 rounded-lg w-3/4">
                <div className="flex flex-row gap-4 mb-2">
                  <div className="w-fit">
                    <img
                      src={issue.image.thumb_url}
                      className="w-full rounded-md"
                    />
                  </div>
                  <div className="w-3/4">
                    <p className="text-xl">{issue.name}</p>
                    <p className="text-sm">
                      {issue.description ? convert(issue.description, {
                        baseElements: {
                          selectors: ["p"],
                        },
                      }) : ''}
                    </p>
                  </div>
                </div>
              </div>
            );
          })}
      </div>
    </>
  );

  // Tab content and header details
  const tabGroup = [
    {
      id: 1,
      name: "Issues in Volume",
      icon: <Icon icon="icon-[solar--documents-bold-duotone]" size="lg" />,
      content: <Issues />,
    },
    {
      id: 2,
      icon: (
        <Icon icon="icon-[solar--users-group-rounded-bold-duotone]" size="lg" />
      ),
      name: "Characters",
      content: <div key={2}>Characters</div>,
    },
    {
      id: 3,
      icon: (
        <Icon icon="icon-[solar--book-bookmark-bold-duotone]" size="lg" />
      ),
      name: "Story Arcs",
      content: (
        <div key={3}>
          <Button onClick={() => getStoryArcs(comicObject?.data)}>
            Get story arcs
          </Button>
          {status === "pending" && <>{status}</>}
          {!isEmpty(storyArcsData) && status === "success" && (
            <>
              <ul>
                {storyArcsData.map((storyArc: StoryArc, idx: number) => {
                  return (
                    <li key={idx}>
                      <span className="text-lg">{storyArc?.name}</span>
                    </li>
                  );
                })}
              </ul>
            </>
          )}
        </div>
      ),
    },
  ];

  // Tabs
  const MetadataTabGroup = () => {
    return (
      <>
        <div className="hidden sm:block mt-7 mb-3 w-fit">
          <div className="border-b border-slate-200">
            <nav className="flex gap-4" aria-label="Tabs">
              {tabGroup.map(({ id, name, icon }) => (
                <a
                  key={id}
                  className={`inline-flex shrink-0 items-center gap-2 px-1 py-1 font-medium text-slate-500 dark:text-slate-400 hover:border-slate-300 hover:border-b hover:dark:text-slate-200 ${
                    active === id
                      ? "border-b border-cyan-50 dark:text-slate-200"
                      : "border-b border-transparent"
                  }`}
                  aria-current="page"
                  onClick={() => setActive(id)}
                >
                  <span className="pt-1">{icon}</span>
                  {name}
                </a>
              ))}
            </nav>
          </div>
        </div>
        {tabGroup.map(({ id, content }) => {
          return active === id ? content : null;
        })}
      </>
    );
  };
  if (isComicObjectFetchedSuccessfully && !isUndefined(comicObject.data)) {
    const { sourcedMetadata } = comicObject.data;
    return (
      <>
        <header className="bg-slate-200 dark:bg-slate-500">
          <div className="mx-auto max-w-screen-xl px-4 py-2 sm:px-6 sm:py-8 lg:px-8 lg:py-4">
            <div className="sm:flex sm:items-center sm:justify-between">
              <div className="text-center sm:text-left">
                <h1 className="text-2xl font-bold text-slate-900 dark:text-white sm:text-3xl">
                  Volumes
                </h1>

                <p className="mt-1.5 text-sm text-slate-500 dark:text-white">
                  Browse your collection of volumes.
                </p>
              </div>
            </div>
          </div>
        </header>
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 mt-4">
          <div>
            <div className="flex flex-row gap-4">
              {/* Volume cover */}
              <Card
                imageUrl={
                  sourcedMetadata.comicvine.volumeInformation.image.small_url
                }
                orientation={"cover-only"}
                hasDetails={false}
              />

              <div>
                <div className="field">
                  {/* Title */}
                  <span className="text-2xl">
                    {sourcedMetadata.comicvine.volumeInformation.name}
                  </span>
                  {/* Comicvine Id */}
                  <div className="control">
                    <dl className={labelValue.row}>
                      <dt className={labelValue.label}>ComicVine Id</dt>
                      <dd className={labelValue.value}>
                        {sourcedMetadata.comicvine.volumeInformation.id}
                      </dd>
                    </dl>
                  </div>
                  {/* Publisher */}
                  <div className="control">
                    <dl className={labelValue.row}>
                      <dt className={labelValue.label}>Publisher</dt>
                      <dd className="inline-flex items-center gap-2">
                        <PublisherLogo
                          name={
                            sourcedMetadata.comicvine.volumeInformation.publisher
                              .name
                          }
                          size="md"
                        />
                      </dd>
                    </dl>
                  </div>
                </div>

                {/* Deck */}
                <div>
                  {!isEmpty(
                    sourcedMetadata.comicvine.volumeInformation.description,
                  )
                    ? ellipsize(
                        convert(
                          sourcedMetadata.comicvine.volumeInformation
                            .description,
                          {
                            baseElements: {
                              selectors: ["p"],
                            },
                          },
                        ),
                        300,
                      )
                    : null}
                </div>
              </div>

              {/* <pre>{JSON.stringify(issuesForVolume, undefined, 2)}</pre> */}
            </div>
            <MetadataTabGroup />
          </div>

          <SlidingPane
            isOpen={visible}
            onRequestClose={() => setVisible(false)}
            title={"Potential Matches in Library"}
            width={"600px"}
          >
            {slidingPanelContentId !== "" &&
              (contentForSlidingPanel as ContentForSlidingPanel)[slidingPanelContentId]?.content()}
          </SlidingPane>
        </div>
      </>
    );
  } else {
    return <></>;
  }
};

export default VolumeDetails;
