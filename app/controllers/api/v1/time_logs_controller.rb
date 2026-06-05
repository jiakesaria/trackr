# frozen_string_literal: true

module API
  module V1
    class TimeLogsController < API::V1::APIController
      before_action :set_issue
      before_action :set_time_log, only: %i[show update destroy]

      def index
        time_logs = policy_scope(TimeLog).where(issue: @issue).order(created_at: :desc)
        render json: time_logs.as_json(include: user_json)
      end

      def show
        authorize @time_log
        render json: @time_log.as_json(include: user_json)
      end

      def create
        time_log = @issue.time_logs.build(time_log_params.merge(user: current_user))
        authorize time_log
        time_log.save!
        render json: time_log.as_json(include: user_json), status: :created
      end

      def update
        authorize @time_log
        @time_log.update!(time_log_params)
        render json: @time_log.as_json(include: user_json)
      end

      def destroy
        authorize @time_log
        @time_log.destroy!
        head :no_content
      end

      private

      def set_issue
        @issue = Issue.find(params[:issue_id])
      end

      def set_time_log
        @time_log = @issue.time_logs.find(params[:id])
      end

      def time_log_params
        params.require(:time_log).permit(:hours, :note)
      end

      def user_json
        { user: { only: %i[id email first_name last_name] } }
      end
    end
  end
end
