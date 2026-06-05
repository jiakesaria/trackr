# frozen_string_literal: true

module API
  module V1
    class IssuesController < API::V1::APIController
      before_action :set_project
      before_action :set_issue, only: %i[show update destroy]

      def index
        issues = policy_scope(Issue).where(project: @project).order(created_at: :desc)
        render json: issues.as_json(include: assignee_json)
      end

      def show
        authorize @issue
        render json: @issue.as_json(include: {
          assignee: { only: %i[id email first_name last_name] },
          comments: { include: { user: { only: %i[id email first_name last_name] } } },
          time_logs: { include: { user: { only: %i[id email first_name last_name] } } }
        })
      end

      def create
        authorize Issue.new(project: @project)
        issue = @project.issues.build(issue_params)
        issue.save!
        render json: issue.as_json(include: assignee_json), status: :created
      end

      def update
        authorize @issue
        @issue.update!(issue_params)
        render json: @issue.as_json(include: assignee_json)
      end

      def destroy
        authorize @issue
        @issue.destroy!
        head :no_content
      end

      private

      def set_project
        @project = Project.find(params[:project_id])
      end

      def set_issue
        @issue = @project.issues.find(params[:id])
      end

      def issue_params
        params.require(:issue).permit(:title, :description, :status, :priority, :assignee_id)
      end

      def assignee_json
        { assignee: { only: %i[id email first_name last_name] } }
      end
    end
  end
end
