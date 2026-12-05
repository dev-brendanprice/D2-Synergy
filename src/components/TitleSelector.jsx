import OverlayTrigger from 'react-bootstrap/OverlayTrigger';
import Tooltip from 'react-bootstrap/Tooltip';
import Form from 'react-bootstrap/Form';
import {useState, useEffect} from "react";
import {get} from "idb-keyval";
import filterSealsBySearch from "../lib/filterSeals.js";
import QuestionIcon from "../static/question-icon.svg";
import TitlesSort from "./TitlesSort.jsx";

function TitleSelector({profiles, searchParams, setSearchParams}) {

    // store two state variables so we can revert the filtered list when the input box is empty etc.
    const [ originalSealsArray, setOriginalSealsArray ] = useState([]); // original copy, dont change
    const [ mutableSealsArray, setMutableSealsArray ] = useState([]); // change this one instead
    const [ showUnobtainable, setShowUnobtainable ] = useState(false);
    const [ hoveredId, setHoveredId ] = useState(null);
    const [ activeSort, setActiveSort ] = useState("Progress");
    // sorts: "Progress" (default, sorts by roster-wide progress), "ABC" (alphabetical)

    // get DestinySeals from idb (async)
    useEffect(() => {
        get('DestinySeals').then(data => {

            // calculate roster completion percentage
            const numberOfProfiles = Object.values(profiles)?.length;
            data.map(seal => {
                const percentage = Object.values(profiles).reduce((sum, profile) => {
                    const match = profile.seals.find(s => s.hash === seal.hash);
                    return sum + (match ? match.completion.percentComplete : 0);
                }, 0);
                seal.rosterPercentComplete = numberOfProfiles > 0 ? percentage / numberOfProfiles : 0;
            });

            const completedTitles = data.filter(seal => seal.rosterPercentComplete === 100);
            // console.log(completedTitles);
            // TODO: sort by completion percentage DESC, move 100% items to end of list

            // sort by progress or alphabetical
            activeSort === "Progress" ?
                data.filter(seal => seal.rosterPercentComplete !== 100)
                    .sort((a, b) => b.rosterPercentComplete - a.rosterPercentComplete).push(...completedTitles) :
                data.sort((a, b) => a.displayProperties.uiName.localeCompare(b.displayProperties.uiName));

            // activeSort === "Progress" ? data.push(completedTitles) : null;
            const sortedSeals = data;
            setOriginalSealsArray(sortedSeals);
            setMutableSealsArray(sortedSeals);
        });

    }, [activeSort, profiles]);


    return <div className="seals-selector-container">
        <div className="seals-selector-filters-container">
            <input className="seal-selector-search" type="text" placeholder="Search seals.."
                   onChange={el => {
                       filterSealsBySearch(el.target.value, {
                           originalSealsArray, setMutableSealsArray
                       })
                   }}/>
            <TitlesSort activeSort={activeSort} setActiveSort={setActiveSort} mutableSealsArray={mutableSealsArray}
                        setMutableSealsArray={setMutableSealsArray} profiles={profiles} />
            <div className="seals-selector-toggles">
                <Form.Check type="switch" id="seal-selector-switch" label="show unobtainable"
                            onChange={(e) =>
                            { setShowUnobtainable(e.target.checked) }} />
                <OverlayTrigger placement="top" container={document.body} overlay={
                    <Tooltip>Some titles are tied to a specific event, meaning they're no longer obtainable
                        after monument of triumph</Tooltip> }>
                    <img className="seals-toggle-icon" src={QuestionIcon} />
                </OverlayTrigger>
            </div>
        </div>

        <div className="seal-selector-text">Selected seal:
            {searchParams.get("seal") === null ? <span> None</span> : ` ${searchParams.get("seal")}`}
        </div>

        <div className="seals-list">
            {mutableSealsArray?.map(seal => (
                <OverlayTrigger key={seal.hash} container={document.body} rootClose placement="bottom"
                                overlay={ <Tooltip>{seal.displayProperties.uiName}</Tooltip> }
                                show={hoveredId === seal.hash} 
                                onToggle={(nextShow) => setHoveredId(nextShow ? seal.hash : null)} >

                    <img className={"seal-icon" +
                                    (searchParams.get("seal") === seal.displayProperties.uiName ? " active-seal" : "") +
                                    (!seal.isObtainable && !showUnobtainable ?
                                        " not-obtainable-hide" : " not-obtainable-show")
                                }
                        src={`https://www.bungie.net${seal.originalIcon}`} alt={seal.displayProperties.uiName}
                        onClick={() => setSearchParams({ seal: seal.displayProperties.uiName })} />
                </OverlayTrigger>
            ))}
        </div>
    </div>
}

export default TitleSelector;