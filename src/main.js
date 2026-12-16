/**
 * @global
 * @type {typeof import('moment')}
 */

// TODO: require timeline helper as dependancy
import {
  completeOnGoingActivity,
  createNewActivity,
  getActivityMoments,
  getConfigurationFromDaily,
  getInitialActivityMoment,
  getTimelineFromDaily,
  isIncompleteActivity,
  promptForIdentifer,
} from "./activityGenerator.js";
import { runSafely } from "./errorHandling.js";
import {
  getDailyNote,
  getWorkflows,
} from "./obsidianUtils.js";
import { assert } from "./utils.js";

export const main = async function ({
  dailyNotePathSchema,
  timerMode // 'interval', 'duration', or 'sequential'
}) {
  return runSafely(async function() {
    assert(['interval', 'duration', 'sequential'].includes(timerMode), "Invalid timer mode!");
    
    const dailyNote = await getDailyNote({ dailyNotePathSchema });

    const config = await getConfigurationFromDaily({ dailyNote });
    const todaysTimeline = getTimelineFromDaily({
      dailyNote,
      activity_regex: config.activity_regex,
    });

    const { activities } = todaysTimeline;

    const workflows = await getWorkflows({
      from: config.workflow_path,
    });

    const incompletedActivities = activities.filter((activity) =>
      isIncompleteActivity({
        activity,
        stopPlaceholderTag: config.timeStopPlaceholderTag,
      }),
    );

    if (incompletedActivities.length > 0) {
      assert(
        incompletedActivities.length <= 1,
        "Failure! More than one activity is marked as incomplete!",
      );

      const ongoingActivity = activities.at(-1);
      const previousActivity = activities.at(-2) || {};

      const ongoingActivityBeginMoment = moment.unix(
        ongoingActivity.begin_time,
      );

      const [beginMoment, endMoment] = ongoingActivityBeginMoment.isValid()
        ? [ongoingActivityBeginMoment, moment()]
        : await getActivityMoments({
            basedOn: moment.unix(previousActivity.end_time),
          });

      const identifier = await promptForIdentifer();

      await completeOnGoingActivity({
        dailyNote,
        identifier,
        beginMoment,
        endMoment,
        config,
      });
    } else if (Array.isArray(activities)) {
      const previousActivity = activities.at(-1);
      
      const timeStart = await (async function () {
        switch(timerMode) {
        case 'interval':
          return moment();
        case 'duration':
          return await getInitialActivityMoment({
            basedOn: previousActivity != undefined ? moment.unix(previousActivity.end_time) : undefined
          });
        case 'sequential':
          const previousActivityEndMoment = previousActivity != undefined ? moment.unix(previousActivity.end_time) : undefined;
          assert(previousActivityEndMoment != undefined, "Cannot continue since last activity! No previous activity end time found!");
          return previousActivityEndMoment.add(1, "seconds");
        default:
          throw new Error('Invalid timer mode!');
        }
      })();
      
      const newActivity = await createNewActivity({
        id: (Number(previousActivity?.id) || 0) + 1,
        workflows,
        timeStart,
        timeStop: config.timeStopPlaceholderTag,
        activityTemplate: config.activity_template,
      });
      await dailyNote.append({ text: "\n" + newActivity });
    } else {
      new Error("Activities did not parse correctly!");
    }
  });
};
