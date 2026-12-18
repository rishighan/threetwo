import React, { ReactElement } from "react";
import Card from "../../../ui/data-display/Carda";
import { Link, useNavigate } from "react-router-dom";
import ellipsize from "ellipsize";
import { isEmpty, isNil, isUndefined, map } from "lodash";
import { detectIssueTypes } from "../../../../shared/utils/tradepaperback.utils";
import { determineCoverFile } from "../../../../shared/utils/metadata.utils";
import Header from "../../../ui/layout/Header";
import useEmblaCarousel from "embla-carousel-react";
import { GetWantedComicsQuery } from "../../../../graphql/generated";
import { SourceMark } from "../../ComicDetail/tabs/reconciler/SourceMark";
import { Badge, PublisherLogo } from "../../../ui/primitives";

type WantedComicsListProps = {
  comics?: GetWantedComicsQuery['getComicBooks']['docs'];
};

export const WantedComicsList = ({
  comics,
}: WantedComicsListProps): ReactElement | null => {
  if (!comics || comics.length === 0) return null;

  const navigate = useNavigate();

  // embla carousel
  const [emblaRef, emblaApi] = useEmblaCarousel({
    loop: false,
    align: "start",
    containScroll: "trimSnaps",
    slidesToScroll: 1,
  });

  return (
    <div>
      {/* TODO: Switch iconClassNames to Solar icon */}
      <Header
        headerContent="Wanted Comics"
        subHeaderContent={<>Comics marked as wanted from various sources</>}
        iconClassNames="mr-2"
        link={"/wanted"}
      />
      <div className="-mr-10 sm:-mr-17 lg:-mr-29 xl:-mr-36 2xl:-mr-42 mt-3">
        <div className="overflow-hidden" ref={emblaRef}>
          <div className="flex">
            {map(
                  comics,
                  (comic) => {
                    const {
                      id,
                      rawFileDetails,
                      sourcedMetadata,
                    } = comic;

                    // Parse sourced metadata (GraphQL returns as strings)
                    const comicvine = typeof sourcedMetadata?.comicvine === 'string'
                      ? JSON.parse(sourcedMetadata.comicvine)
                      : sourcedMetadata?.comicvine;
                    const comicInfo = typeof sourcedMetadata?.comicInfo === 'string'
                      ? JSON.parse(sourcedMetadata.comicInfo)
                      : sourcedMetadata?.comicInfo;
                    const locg = sourcedMetadata?.locg;

                    const isComicBookMetadataAvailable = !isUndefined(comicvine);
                    const consolidatedComicMetadata = {
                      rawFileDetails,
                      comicvine,
                      comicInfo,
                      locg,
                    };
    
                    const {
                      issueName,
                      url,
                      publisher = null,
                    } = determineCoverFile(consolidatedComicMetadata);
                    const titleElement = (
                      <Link to={"/comic/details/" + id}>
                        {ellipsize(issueName, 20)}
                        {publisher && (
                          <p>
                            <PublisherLogo name={publisher} size="sm" colorClassName="text-slate-900" />
                          </p>
                        )}
                      </Link>
                    );
                    return (
                      <div
                        key={id}
                        className="flex-[0_0_200px] min-w-0 sm:flex-[0_0_220px] md:flex-[0_0_240px] lg:flex-[0_0_260px] xl:flex-[0_0_280px] pr-[15px]"
                      >
                        <Card
                          orientation={"vertical-2"}
                          imageUrl={url}
                          hasDetails
                          title={issueName ? titleElement : <span>No Name</span>}
                          cardState="wanted"
                        >
                          <div className="pb-1">
                            <div className="flex flex-row gap-2">
                              {/* Issue type */}
                              {isComicBookMetadataAvailable &&
                              !isNil(detectIssueTypes(comicvine?.description)) ? (
                                <div className="my-2">
                                  <Badge icon="icon-[solar--book-2-bold-duotone]">{
                                        detectIssueTypes(comicvine?.description)
                                          ?.displayName
                                      }</Badge>
                                </div>
                              ) : null}
                              {/* Wanted comics - info not available in current GraphQL query */}
                            </div>
                            {/* source marks: the same size and spacing as RecentlyImported's ComicVine mark */}
                            <div className="flex flex-row items-center gap-2 mt-2 pb-1">
                              {isComicBookMetadataAvailable && (
                                <SourceMark source="comicvine" size="xs" colorClassName="text-slate-900" />
                              )}
                              {!isEmpty(locg) && (
                                <SourceMark source="locg" size="xs" colorClassName="text-slate-900" />
                              )}
                            </div>
                          </div>
                        </Card>
                      </div>
                    );
                  },
                )}
              </div>
            </div>
          </div>
        </div>
  );
};
